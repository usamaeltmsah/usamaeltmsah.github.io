import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { anchorsIn, brokenLinks, extractLinks, internalTarget } from '../scripts/links';

const origin = 'https://example.github.io';

describe('extractLinks', () => {
  it('reads href, src and every srcset URL, decoding &amp;', () => {
    const html = '<a href="/a/?x=1&amp;y=2">a</a><img src="/i.png" srcset="/i-1.webp 400w, /i-2.webp 800w">';
    expect(extractLinks(html)).toEqual(['/a/?x=1&y=2', '/i.png', '/i-1.webp', '/i-2.webp']);
  });
});

describe('anchorsIn', () => {
  it('collects ids and name anchors', () => {
    expect(anchorsIn('<section id="work"></section><a name="old"></a>')).toEqual(new Set(['work', 'old']));
  });
});

describe('internalTarget', () => {
  it('resolves relative, root and same-site absolute links', () => {
    expect(internalTarget('#contact', '/', origin)).toEqual({ path: '/', hash: 'contact' });
    expect(internalTarget('/projects/x/', '/', origin)).toEqual({ path: '/projects/x/', hash: '' });
    expect(internalTarget(`${origin}/cv/`, '/', origin)).toEqual({ path: '/cv/', hash: '' });
    expect(internalTarget('../cv/', '/projects/x/', origin)).toEqual({ path: '/projects/cv/', hash: '' });
  });

  it('skips other sites and non-page schemes', () => {
    for (const link of ['https://github.com/x', 'mailto:a@b.co', 'tel:+20100', 'data:image/png;base64,x']) {
      expect(internalTarget(link, '/', origin), link).toBeNull();
    }
  });
});

describe('brokenLinks', () => {
  const dist = mkdtempSync(join(tmpdir(), 'links-'));
  mkdirSync(join(dist, 'cv'));
  writeFileSync(join(dist, 'index.html'), '<section id="work"></section><a href="/cv/">CV</a><a href="#work">w</a><a href="/cv.pdf">pdf</a>');
  writeFileSync(join(dist, 'cv', 'index.html'), '<a href="/#contact">c</a><a href="/missing/">m</a><img src="/cv/photo.png"><a href="https://x.com">x</a>');
  writeFileSync(join(dist, 'cv.pdf'), '%PDF');

  it('reports missing pages, files and anchors, and nothing else', () => {
    expect(brokenLinks(dist, ['/', '/cv/'], origin)).toEqual([
      '/cv/ → /#contact (no element with id "contact")',
      '/cv/ → /missing/ (no such page or file)',
      '/cv/ → /cv/photo.png (no such page or file)',
    ]);
  });
});
