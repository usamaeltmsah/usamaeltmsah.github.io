// Cookie-free engagement events for GoatCounter: sections reached, visible reading time and
// contact clicks. Each is sent at most once per page view.
import { READ_TIME_MARKS, contactEvent, pageKey } from '../lib/analytics';

interface GoatCounter { count?: (vars: { path: string; title?: string; event: boolean }) => void }
declare global { interface Window { goatcounter?: GoatCounter } }

const page = pageKey(location.pathname);
const sent = new Set<string>();
const queue: string[] = [];

/** count.js loads async, so events wait in a queue until it's ready. */
function flush(): boolean {
  const count = window.goatcounter?.count;
  if (!count) return false;
  for (const path of queue.splice(0)) count({ path, title: page, event: true });
  return true;
}

function send(path: string): void {
  if (sent.has(path)) return;
  sent.add(path);
  queue.push(path);
  flush();
}

const wait = setInterval(() => { if (flush()) clearInterval(wait); }, 1000);
setTimeout(() => clearInterval(wait), 30_000);

// 1. Sections reached: the first time a section enters the top three quarters of the screen.
//    (A ratio threshold would never fire for sections taller than the screen.)
const sections = document.querySelectorAll<HTMLElement>('main section[id]:not(#top)');
if (sections.length && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      send(`section-${e.target.id}`);
      seen.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -25% 0px' });
  sections.forEach((s) => seen.observe(s));
}

// 2. Reading time: only seconds while the tab is visible count.
let visible = 0;
const marks = [...READ_TIME_MARKS];
const tick = setInterval(() => {
  if (document.visibilityState !== 'visible') return;
  visible += 5;
  while (marks.length && visible >= marks[0].seconds) send(`time-${marks.shift()!.label}-${page}`);
  if (!marks.length) clearInterval(tick);
}, 5000);

// 3. Contact clicks; download buttons are already counted by data-goatcounter-click.
document.addEventListener('click', (ev) => {
  const el = (ev.target as Element | null)?.closest?.('a[href], button[data-email]');
  if (!el || el.hasAttribute('data-goatcounter-click')) return;
  const name = el instanceof HTMLAnchorElement ? contactEvent(el.href, location.origin) : 'contact-copy-email';
  if (name) send(name);
}, { capture: true });
