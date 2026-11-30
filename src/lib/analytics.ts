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

/** Events that mean a visitor tried to get in touch; their sum is the "contacts" goal. */
export const CONTACT_EVENTS: readonly string[] = [
  'contact-email', 'contact-copy-email', 'cta-hire-me', 'outbound-linkedin', 'outbound-upwork',
];
