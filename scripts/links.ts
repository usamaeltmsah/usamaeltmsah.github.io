// Finds broken internal links in the built site: missing pages or files, and #anchors with no
// matching id. External links are left alone (they fail for reasons outside the site).
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** href and src values, plus each URL in srcset. */
export function extractLinks(html: string): string[] {
  const out: string[] = [];
  for (const m of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) out.push(m[1]);
  for (const m of html.matchAll(/\ssrcset="([^"]*)"/g)) {
    for (const part of m[1].split(',')) { const url = part.trim().split(/\s+/)[0]; if (url) out.push(url); }
  }
  return out.map((u) => u.replace(/&amp;/g, '&'));
}

/** Element ids (and legacy name anchors) a #fragment can point at. */
export function anchorsIn(html: string): Set<string> {
  return new Set([...html.matchAll(/\s(?:id|name)="([^"]+)"/g)].map((m) => m[1]));
}

export type Target = { path: string; hash: string } | null;

/**
 * Where a link points inside the site, as a URL path plus fragment, or null for links that
 * aren't checked (other hosts, mailto:, data: and the like). `page` is the linking page's path.
 */
export function internalTarget(link: string, page: string, origin: string): Target {
  if (/^(mailto|tel|data|javascript|blob):/i.test(link)) return null;
  let url: URL;
  try {
    url = new URL(link, origin + page);
  } catch {
    return { path: link, hash: '' }; // unparsable: report it
  }
  if (url.origin !== origin) return null;
  return { path: decodeURIComponent(url.pathname), hash: decodeURIComponent(url.hash.slice(1)) };
}

/** The file in `dist` that serves a URL path, or undefined when none does. */
export function fileFor(dist: string, path: string): string | undefined {
  const candidates = path.endsWith('/') ? [join(dist, path, 'index.html')] : [join(dist, path), join(dist, path, 'index.html'), join(dist, `${path}.html`)];
  return candidates.find((f) => existsSync(f) && statSync(f).isFile());
}

/** Every broken internal link across the given pages, as "page → link (reason)". */
export function brokenLinks(dist: string, pages: string[], origin: string): string[] {
  const problems: string[] = [];
  const anchorCache = new Map<string, Set<string>>();
  const anchorsOf = (file: string) => {
    if (!anchorCache.has(file)) anchorCache.set(file, anchorsIn(readFileSync(file, 'utf8')));
    return anchorCache.get(file)!;
  };
  for (const page of pages) {
    const file = fileFor(dist, page)!;
    for (const link of new Set(extractLinks(readFileSync(file, 'utf8')))) {
      const t = internalTarget(link, page, origin);
      if (!t) continue;
      const target = fileFor(dist, t.path);
      if (!target) { problems.push(`${page} → ${link} (no such page or file)`); continue; }
      if (t.hash && target.endsWith('.html') && !anchorsOf(target).has(t.hash)) problems.push(`${page} → ${link} (no element with id "${t.hash}")`);
    }
  }
  return problems;
}
