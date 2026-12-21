import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { statsSchema } from '../src/lib/schemas';
import { countChange, periodRange, summarize, timeChange, withTrends, type PeriodInput } from '../scripts/stats';

const input = (over: Partial<PeriodInput> = {}): PeriodInput => ({
  label: 'Last 7 days',
  start: new Date('2026-11-23T08:00:00Z'),
  end: new Date('2026-11-30T08:41:00Z'),
  hits: [
    { path: '/', event: false, count: 80 },
    { path: '/cv', event: false, count: 12 },
    { path: '/cv-download/', event: false, count: 3 },
    { path: '/projects/uf-news/', event: false, count: 5 },
    { path: 'section-experience', event: true, count: 40 },
    { path: 'section-contact', event: true, count: 20 },
    { path: 'time-30s-home', event: true, count: 50 },
    { path: 'download-cv', event: true, count: 4 },
    { path: 'contact-email', event: true, count: 2 },
    { path: 'outbound-upwork', event: true, count: 3 },
    { path: 'outbound-github', event: true, count: 9 },
    { path: 'visit-0-10s', event: true, count: 6 },
    { path: 'visit-1-2m', event: true, count: 2 },
  ],
  ownHost: 'usamaeltmsah.github.io',
  referrers: [{ name: 'linkedin.com', count: 7 }, { name: 'Google', count: 9 }, { name: 'none', count: 0 }, { name: 'usamaeltmsah.github.io/cv', count: 13 }, { name: 'usamaeltmsah.github.io', count: 1 }],
  countries: [{ name: 'Egypt', count: 30 }],
  ...over,
});

describe('periodRange', () => {
  it('covers the last N days with the start rounded down to the hour', () => {
    const { start, end } = periodRange(new Date('2026-11-30T08:41:12Z'), 7);
    expect(start.toISOString()).toBe('2026-11-23T08:00:00.000Z');
    expect(end.toISOString()).toBe('2026-11-30T08:41:12.000Z');
  });
});

describe('summarize', () => {
  const s = summarize(input());

  it('counts visitors without events, CV views and CV downloads', () => {
    expect(s).toMatchObject({ start: '2026-11-23', end: '2026-11-30', visitors: 100, cvViews: 15, cvDownloads: 4 });
  });

  it('counts a visitor whenever a page row exists, so visitors and top pages never disagree', () => {
    const one = summarize(input({ hits: [{ path: '/chess', event: false, count: 1 }, { path: 'time-30s-chess', event: true, count: 1 }] }));
    expect(one).toMatchObject({ visitors: 1, topPages: [{ name: '/chess', count: 1 }] });
  });

  it('sums contact clicks, leaving out non-contact links such as GitHub', () => {
    expect(s.contacts).toBe(5);
    expect(s.contactClicks).toEqual([{ name: 'outbound-upwork', count: 3 }, { name: 'contact-email', count: 2 }]);
  });

  it('reports section reach as a share of homepage visitors', () => {
    expect(s.sections).toEqual([
      { name: 'experience', count: 40, percent: 50 },
      { name: 'contact', count: 20, percent: 25 },
    ]);
  });

  it('matches CV pages with or without the trailing slash', () => {
    expect(summarize(input({ hits: [{ path: '/cv/', event: false, count: 2 }, { path: '/cv-download', event: false, count: 1 }] })).cvViews).toBe(3);
  });

  it('sorts lists by count and drops empty rows and links within the site', () => {
    expect(s.topPages.map((r) => r.name)).toEqual(['/', '/cv', '/projects/uf-news/', '/cv-download/']);
    expect(s.referrers).toEqual([{ name: 'Google', count: 9 }, { name: 'linkedin.com', count: 7 }]);
    expect(s.readingTime).toEqual([{ name: 'time-30s-home', count: 50 }]);
  });

  it('names visits with no referrer or location', () => {
    const r = summarize(input({ referrers: [{ name: '', count: 5 }], countries: [{ name: ' ', count: 2 }] }));
    expect(r.referrers).toEqual([{ name: 'Direct or unknown', count: 5 }]);
    expect(r.countries).toEqual([{ name: 'Unknown', count: 2 }]);
  });

  it('averages time on a page from the visit-length buckets', () => {
    expect(s).toMatchObject({ averageTimeOnPage: '26s', averageTimeOnPageSeconds: 26, pageViewsTimed: 8 });
    expect(s.visitLengths).toEqual([{ name: '0-10s', count: 6, percent: 75 }, { name: '1-2m', count: 2, percent: 25 }]);
  });

  it('handles a period with no traffic', () => {
    const empty = summarize(input({ hits: [], referrers: [], countries: [] }));
    expect(empty).toMatchObject({ visitors: 0, cvViews: 0, cvDownloads: 0, contacts: 0, sections: [], topPages: [], averageTimeOnPage: '', visitLengths: [] });
  });

  it('produces data the CMS schema accepts', () => {
    expect(() => statsSchema.parse({ updated: '2026-11-30T08:41:12Z', dashboard: 'https://x.goatcounter.com', periods: [s] })).not.toThrow();
  });
});

describe('src/content/stats.json', () => {
  it('matches the schema', () => {
    const file = JSON.parse(readFileSync(join(import.meta.dirname, '../src/content/stats.json'), 'utf8'));
    expect(() => statsSchema.parse(file)).not.toThrow();
  });
});

describe('trends', () => {
  it('describes count changes against the previous period', () => {
    expect(countChange(42, 32)).toBe('+31% (was 32)');
    expect(countChange(2, 4)).toBe('-50% (was 4)');
    expect(countChange(5, 0)).toBe('new (was 0)');
    expect(countChange(3, 3)).toBe('no change');
    expect(countChange(0, 0)).toBe('no change');
  });

  const now = summarize(input());
  const before = summarize(input({ hits: [{ path: '/', event: false, count: 50 }, { path: 'visit-0-10s', event: true, count: 4 }] }));

  it('describes the change in average time on a page', () => {
    expect(timeChange(now, before)).toBe('+21s (was 5s)');
    expect(timeChange(now, summarize(input({ hits: [] })))).toBe('');
  });

  it('adds every trend to the current period', () => {
    expect(withTrends(now, before)).toMatchObject({
      visitors: 100, visitorsChange: '+100% (was 50)', cvViewsChange: 'new (was 0)', contactsChange: 'new (was 0)', averageTimeChange: '+21s (was 5s)',
    });
  });
});
