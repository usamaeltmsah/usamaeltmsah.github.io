// Fails the build when a page links to a missing page, file or #anchor. Runs after the CV PDF
// and share images are written, since pages link to both.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { brokenLinks } from './links.ts';

const dist = join(import.meta.dirname, '../dist');
const origin = new URL(JSON.parse(readFileSync(join(import.meta.dirname, '../src/content/profile.json'), 'utf8')).url).origin;

const pages = readdirSync(dist, { recursive: true, encoding: 'utf8' })
  .filter((f) => f.endsWith('.html'))
  .map((f) => `/${relative(dist, join(dist, f)).split(sep).join('/')}`.replace(/index\.html$/, ''));

const problems = brokenLinks(dist, pages, origin);
if (problems.length) {
  console.error(`[links] ${problems.length} broken link(s):\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`[links] checked ${pages.length} pages: no broken internal links`);
