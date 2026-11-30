// Turns GoatCounter API responses into the summary the CMS shows (src/content/stats.json).
import { CONTACT_EVENTS, VISIT_BUCKETS, averageVisitSeconds, formatDuration } from '../src/lib/analytics.ts';
import type { StatPeriod } from '../src/lib/schemas.ts';

/** A path or event row from GET /stats/hits. */
export interface Hit { path: string; event: boolean; count: number }
/** A row from GET /stats/{toprefs,locations,…}. */
export interface Row { name: string; count: number }

export interface PeriodInput {
  label: string;
  start: Date;
  end: Date;
  /** `total` and `total_events` from GET /stats/total. */
  total: number;
  totalEvents: number;
  hits: Hit[];
  /** The site's own host; links between its pages aren't referrers. */
  ownHost: string;
  referrers: Row[];
  countries: Row[];
}

const TOP = 10;
/** GoatCounter lists visits with no referrer or unknown location under an empty name. */
const UNKNOWN = { referrers: 'Direct or unknown', countries: 'Unknown' };
// GoatCounter stores paths without the trailing slash (/cv), so paths are compared without it.
const CV_PATHS = ['/cv', '/cv-download'];
const bare = (path: string) => path.replace(/(\/index\.html|\/)$/, '') || '/';

const day = (d: Date) => d.toISOString().slice(0, 10);
const byCount = (a: Row, b: Row) => b.count - a.count || a.name.localeCompare(b.name);
const top = (rows: Row[], n = TOP) => rows.filter((r) => r.count > 0).sort(byCount).slice(0, n);
const named = (rows: Row[], fallback: string) => rows.map((r) => ({ ...r, name: r.name.trim() || fallback }));
const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0);

/** The last `days` days up to `now`, with the start rounded down to the hour as the API asks. */
export function periodRange(now: Date, days: number): { start: Date; end: Date } {
  const end = new Date(now);
  const start = new Date(now.getTime() - days * 86_400_000);
  start.setUTCMinutes(0, 0, 0);
  return { start, end };
}

export function summarize(p: PeriodInput): StatPeriod {
  const pages = p.hits.filter((h) => !h.event);
  const events = new Map<string, number>();
  for (const h of p.hits.filter((x) => x.event)) events.set(h.path, (events.get(h.path) ?? 0) + h.count);
  const eventRows = (keep: (name: string) => boolean) =>
    [...events].filter(([name]) => keep(name)).map(([name, count]) => ({ name, count }));
  const home = pages.filter((h) => bare(h.path) === '/').reduce((n, h) => n + h.count, 0);
  const contactClicks = top(eventRows((n) => CONTACT_EVENTS.includes(n)), CONTACT_EVENTS.length);
  const lengths = new Map(VISIT_BUCKETS.map((b) => [b.label, events.get(`visit-${b.label}`) ?? 0]));
  const timed = [...lengths.values()].reduce((n, c) => n + c, 0);
  const avg = averageVisitSeconds(lengths);

  return {
    label: p.label,
    start: day(p.start),
    end: day(p.end),
    visitors: Math.max(0, p.total - p.totalEvents),
    cvViews: pages.filter((h) => CV_PATHS.includes(bare(h.path))).reduce((n, h) => n + h.count, 0),
    cvDownloads: events.get('download-cv') ?? 0,
    contacts: contactClicks.reduce((n, r) => n + r.count, 0),
    averageTimeOnPage: timed > 0 ? formatDuration(avg) : '',
    visitorsChange: '', cvViewsChange: '', cvDownloadsChange: '', contactsChange: '', averageTimeChange: '',
    averageTimeOnPageSeconds: avg,
    pageViewsTimed: timed,
    // In bucket order (shortest first) rather than by count, so it reads as a distribution.
    visitLengths: VISIT_BUCKETS.map((b) => ({ name: b.label, count: lengths.get(b.label)!, percent: pct(lengths.get(b.label)!, timed) })).filter((r) => r.count > 0),
    topPages: top(pages.map((h) => ({ name: h.path, count: h.count }))),
    // Share of homepage visitors who reached each section.
    sections: top(eventRows((n) => n.startsWith('section-')), 20)
      .map((r) => ({ name: r.name.slice('section-'.length), count: r.count, percent: pct(r.count, home) })),
    readingTime: top(eventRows((n) => n.startsWith('time-')), 30),
    contactClicks,
    referrers: top(named(p.referrers, UNKNOWN.referrers).filter((r) => r.name !== p.ownHost && !r.name.startsWith(`${p.ownHost}/`))),
    countries: top(named(p.countries, UNKNOWN.countries)),
  };
}

/** "+30% (was 32)", "-50% (was 4)", "new (was 0)" or "no change". */
export function countChange(now: number, before: number): string {
  if (now === before) return 'no change';
  if (before === 0) return 'new (was 0)';
  const pctDiff = Math.round(((now - before) / before) * 100);
  return `${pctDiff > 0 ? '+' : ''}${pctDiff}% (was ${before})`;
}

/** "+12s (was 1m 5s)" for average times; '' when either period has no timed page views. */
export function timeChange(now: StatPeriod, before: StatPeriod): string {
  if (!now.pageViewsTimed || !before.pageViewsTimed) return '';
  const diff = now.averageTimeOnPageSeconds - before.averageTimeOnPageSeconds;
  if (diff === 0) return 'no change';
  return `${diff > 0 ? '+' : '-'}${formatDuration(Math.abs(diff))} (was ${before.averageTimeOnPage})`;
}

/** The current period with its change against the period just before. */
export function withTrends(now: StatPeriod, before: StatPeriod): StatPeriod {
  return {
    ...now,
    visitorsChange: countChange(now.visitors, before.visitors),
    cvViewsChange: countChange(now.cvViews, before.cvViews),
    cvDownloadsChange: countChange(now.cvDownloads, before.cvDownloads),
    contactsChange: countChange(now.contacts, before.contacts),
    averageTimeChange: timeChange(now, before),
  };
}
