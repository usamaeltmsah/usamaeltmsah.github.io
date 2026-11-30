/** GoatCounter site code (the part before .goatcounter.com). Empty turns analytics off. */
export const GOATCOUNTER_CODE = 'usamaeltmsah';

const CODE = /^[a-z0-9][a-z0-9-]{0,48}[a-z0-9]$/;

/** The count endpoint for a GoatCounter code, or undefined when the code is empty. */
export function goatCounterEndpoint(code: string): string | undefined {
  if (code === '') return undefined;
  if (!CODE.test(code)) throw new Error(`Invalid GoatCounter code "${code}": use lowercase letters, digits and dashes`);
  return `https://${code}.goatcounter.com/count`;
}

/** Visible seconds on a page after which a `time-…` event is sent, with its label. */
export const READ_TIME_MARKS: readonly { seconds: number; label: string }[] = [
  { seconds: 30, label: '30s' },
  { seconds: 120, label: '2m' },
  { seconds: 300, label: '5m' },
];

/**
 * Buckets for how long a page view stayed visible. GoatCounter only counts events, so the
 * length is sent as a bucket; `mid` is the value used for the average (the last is capped).
 */
export const VISIT_BUCKETS: readonly { label: string; upTo: number; mid: number }[] = [
  { label: '0-10s', upTo: 10, mid: 5 },
  { label: '10-30s', upTo: 30, mid: 20 },
  { label: '30-60s', upTo: 60, mid: 45 },
  { label: '1-2m', upTo: 120, mid: 90 },
  { label: '2-5m', upTo: 300, mid: 210 },
  { label: '5-10m', upTo: 600, mid: 450 },
  { label: '10m-plus', upTo: Infinity, mid: 900 },
];

/** The bucket label for a visible duration in seconds. */
export function visitBucket(seconds: number): string {
  return VISIT_BUCKETS.find((b) => seconds < b.upTo)!.label;
}

/** Weighted average, in whole seconds, of bucket counts keyed by label; 0 without data. */
export function averageVisitSeconds(counts: ReadonlyMap<string, number>): number {
  let n = 0, sum = 0;
  for (const b of VISIT_BUCKETS) { const c = counts.get(b.label) ?? 0; n += c; sum += c * b.mid; }
  return n > 0 ? Math.round(sum / n) : 0;
}

/** "45s", "1m 30s", "12m". */
export function formatDuration(seconds: number): string {
  const s = Math.round(seconds), m = Math.floor(s / 60), r = s % 60;
  if (m === 0) return `${r}s`;
  return r === 0 ? `${m}m` : `${m}m ${r}s`;
}

/** A short, stable name for a page path: `/` is `home`, `/projects/uf-news/` is `projects-uf-news`. */
export function pageKey(path: string): string {
  const key = path.replace(/index\.html$/, '').replace(/^\/+|\/+$/g, '').replace(/\//g, '-');
  return key === '' ? 'home' : key;
}

/** Contact sites counted as outbound clicks, by host. */
const OUTBOUND: Record<string, string> = {
  'linkedin.com': 'linkedin',
  'github.com': 'github',
  'upwork.com': 'upwork',
  'x.com': 'x',
  'twitter.com': 'x',
  'youtube.com': 'youtube',
  'dev.to': 'devto',
  'leetcode.com': 'leetcode',
  'codeforces.com': 'codeforces',
  'hackerrank.com': 'hackerrank',
};

/** The event name for a click on a contact link, or undefined for links that aren't contact routes. */
export function contactEvent(href: string, origin: string): string | undefined {
  let url: URL;
  try {
    url = new URL(href, origin);
  } catch {
    return undefined;
  }
  if (url.protocol === 'mailto:') return 'contact-email';
  if (url.origin === origin) return url.hash === '#contact' ? 'cta-hire-me' : undefined;
  const host = url.hostname.replace(/^www\./, '');
  const site = Object.keys(OUTBOUND).find((h) => host === h || host.endsWith(`.${h}`));
  return site && `outbound-${OUTBOUND[site]}`;
}

/** Outreach channels with their own tagged links, so the stats show which one brings visitors. */
export const CHANNELS: readonly { ref: string; label: string }[] = [
  { ref: 'upwork', label: 'Upwork (profile and proposals)' },
  { ref: 'linkedin', label: 'LinkedIn' },
  { ref: 'github', label: 'GitHub profile' },
  { ref: 'email', label: 'Email signature' },
  { ref: 'whatsapp', label: 'WhatsApp' },
];

/**
 * Tagged links for each channel. GoatCounter reads `?ref=` as the referrer, and the page's
 * canonical link keeps the counted path clean.
 */
export function shareLinks(site: string): { name: string; url: string }[] {
  const base = site.replace(/\/$/, '');
  return CHANNELS.flatMap((c) => [
    { name: `${c.label}: portfolio`, url: `${base}/?ref=${c.ref}` },
    { name: `${c.label}: CV`, url: `${base}/cv-download/?ref=${c.ref}` },
  ]);
}

/** Events that mean a visitor tried to get in touch; their sum is the "contacts" goal. */
export const CONTACT_EVENTS: readonly string[] = [
  'contact-email', 'contact-copy-email', 'cta-hire-me', 'outbound-linkedin', 'outbound-upwork',
];
