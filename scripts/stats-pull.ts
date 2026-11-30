// Pulls visitor stats from the GoatCounter API into src/content/stats.json, the CMS's
// "Visitor stats" page. Run daily by .github/workflows/stats.yml; needs GOATCOUNTER_TOKEN.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { readFileSync } from 'node:fs';
import { GOATCOUNTER_CODE, shareLinks } from '../src/lib/analytics.ts';
import { statsSchema } from '../src/lib/schemas.ts';
import { periodRange, summarize, withTrends, type Hit, type Row } from './stats.ts';

const token = process.env.GOATCOUNTER_TOKEN;
if (!token) throw new Error('GOATCOUNTER_TOKEN is not set: create a read-only API key in GoatCounter (Settings → API) and add it as a repository secret');
if (!GOATCOUNTER_CODE) throw new Error('GOATCOUNTER_CODE in src/lib/analytics.ts is empty');

const site = `https://${GOATCOUNTER_CODE}.goatcounter.com`;
const PERIODS = [{ label: 'Last 7 days', days: 7 }, { label: 'Last 30 days', days: 30 }];
const MAX_PAGES = 10;
const siteUrl: string = JSON.parse(readFileSync(join(import.meta.dirname, '../src/content/profile.json'), 'utf8')).url;
const ownHost = new URL(siteUrl).host;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * GET an API endpoint; the API allows 4 requests a second, so calls are spaced and 429s retried.
 * GoatCounter answers 404 "not found" when a range has no recorded data, so that returns `empty`.
 */
async function api<T>(path: string, params: Record<string, string | string[]>, empty: T, attempt = 1): Promise<T> {
  const url = new URL(`${site}/api/v0${path}`);
  for (const [k, v] of Object.entries(params)) for (const x of [v].flat()) url.searchParams.append(k, x);
  await sleep(300);
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } });
  if (res.status === 429 && attempt < 4) {
    await sleep(Number(res.headers.get('X-Rate-Limit-Reset') ?? 1) * 1000 + 250);
    return api<T>(path, params, empty, attempt + 1);
  }
  if (!res.ok) {
    const body = await res.text();
    if (res.status === 404 && /"not found"/.test(body)) {
      console.warn(`[stats] ${path}: no data in ${params.start} to ${params.end}`);
      return empty;
    }
    const hint = res.status === 401 ? ' (the API key is wrong)' : res.status === 403 ? ' (the API key lacks permission to read stats)' : '';
    throw new Error(`GoatCounter ${path} returned ${res.status}${hint}: ${body.slice(0, 300)}`);
  }
  return (await res.json()) as T;
}

async function allHits(range: Record<string, string>): Promise<Hit[]> {
  const hits: (Hit & { path_id: number })[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const res = await api<{ hits: (Hit & { path_id: number })[]; more: boolean }>('/stats/hits', {
      ...range, limit: '100', exclude_paths: hits.map((h) => String(h.path_id)),
    }, { hits: [], more: false });
    hits.push(...res.hits);
    if (!res.more) return hits;
  }
  console.warn(`[stats] stopped after ${MAX_PAGES} pages of paths`);
  return hits;
}

const rows = async (page: string, range: Record<string, string>) =>
  (await api<{ stats: Row[] }>(`/stats/${page}`, { ...range, limit: '10' }, { stats: [] })).stats;

const now = new Date();
const periods = [];
for (const { label, days } of PERIODS) {
  const { start, end } = periodRange(now, days);
  const range = { start: start.toISOString(), end: end.toISOString() };
  const total = await api<{ total: number; total_events: number }>('/stats/total', range, { total: 0, total_events: 0 });
  const current = summarize({
    label, start, end, total: total.total, totalEvents: total.total_events,
    hits: await allHits(range), ownHost, referrers: await rows('toprefs', range), countries: await rows('locations', range),
  });
  // The same length of time just before, for the trend figures.
  const prev = periodRange(start, days);
  const prevRange = { start: prev.start.toISOString(), end: prev.end.toISOString() };
  const prevTotal = await api<{ total: number; total_events: number }>('/stats/total', prevRange, { total: 0, total_events: 0 });
  const previous = summarize({
    label, ...prev, total: prevTotal.total, totalEvents: prevTotal.total_events,
    hits: await allHits(prevRange), ownHost, referrers: [], countries: [],
  });
  periods.push(withTrends(current, previous));
}

const stats = statsSchema.parse({ updated: now.toISOString().replace(/\.\d+Z$/, 'Z'), dashboard: site, shareLinks: shareLinks(siteUrl), periods });
const file = join(import.meta.dirname, '../src/content/stats.json');
writeFileSync(file, `${JSON.stringify(stats, null, 2)}\n`);
console.log(`[stats] wrote ${file}: ${periods.map((p) => `${p.label}: ${p.visitors} visitors`).join(', ')}`);
