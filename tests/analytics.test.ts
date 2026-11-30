import { describe, expect, it } from 'vitest';
import { CHANNELS, GOATCOUNTER_CODE, READ_TIME_MARKS, averageVisitSeconds, contactEvent, formatDuration, goatCounterEndpoint, pageKey, shareLinks, visitBucket } from '../src/lib/analytics';

describe('goatCounterEndpoint', () => {
  it('builds the count URL for a site code', () => {
    expect(goatCounterEndpoint('usamafouad')).toBe('https://usamafouad.goatcounter.com/count');
    expect(goatCounterEndpoint('usama-fouad')).toBe('https://usama-fouad.goatcounter.com/count');
  });

  it('turns analytics off for an empty code', () => {
    expect(goatCounterEndpoint('')).toBeUndefined();
  });

  it('rejects codes that are not a GoatCounter subdomain', () => {
    for (const bad of ['Usama', 'usama.fouad', '-usama', 'usama-', 'a', 'https://x.goatcounter.com']) {
      expect(() => goatCounterEndpoint(bad), bad).toThrow(/Invalid GoatCounter code/);
    }
  });

  it('has a valid configured code', () => {
    expect(() => goatCounterEndpoint(GOATCOUNTER_CODE)).not.toThrow();
  });
});

describe('pageKey', () => {
  it('names pages by their path', () => {
    expect(pageKey('/')).toBe('home');
    expect(pageKey('/index.html')).toBe('home');
    expect(pageKey('/cv/')).toBe('cv');
    expect(pageKey('/projects/uf-news/')).toBe('projects-uf-news');
  });
});

describe('READ_TIME_MARKS', () => {
  it('is in ascending order with unique labels', () => {
    const secs = READ_TIME_MARKS.map((m) => m.seconds);
    expect(secs).toEqual([...secs].sort((a, b) => a - b));
    expect(new Set(READ_TIME_MARKS.map((m) => m.label)).size).toBe(READ_TIME_MARKS.length);
  });
});

describe('contactEvent', () => {
  const origin = 'https://usamaeltmsah.github.io';

  it('names email and hire-me clicks', () => {
    expect(contactEvent('mailto:someone@example.com', origin)).toBe('contact-email');
    expect(contactEvent('/#contact', origin)).toBe('cta-hire-me');
    expect(contactEvent(`${origin}/#contact`, origin)).toBe('cta-hire-me');
  });

  it('names clicks to contact sites, with or without www', () => {
    expect(contactEvent('https://www.linkedin.com/in/someone', origin)).toBe('outbound-linkedin');
    expect(contactEvent('https://github.com/usamaeltmsah', origin)).toBe('outbound-github');
    expect(contactEvent('https://www.upwork.com/freelancers/~01', origin)).toBe('outbound-upwork');
    expect(contactEvent('https://twitter.com/x', origin)).toBe('outbound-x');
  });

  it('ignores other links', () => {
    expect(contactEvent('/cv/', origin)).toBeUndefined();
    expect(contactEvent('/#work', origin)).toBeUndefined();
    expect(contactEvent('https://jsonresume.org/schema', origin)).toBeUndefined();
    expect(contactEvent('https://notgithub.com/x', origin)).toBeUndefined();
    expect(contactEvent('http://[bad', origin)).toBeUndefined();
  });
});

describe('shareLinks', () => {
  it('tags the portfolio and the CV link for every channel', () => {
    const links = shareLinks('https://usamaeltmsah.github.io/');
    expect(links).toHaveLength(CHANNELS.length * 2);
    expect(links).toContainEqual({ name: 'Upwork (profile and proposals): portfolio', url: 'https://usamaeltmsah.github.io/?ref=upwork' });
    expect(links).toContainEqual({ name: 'Upwork (profile and proposals): CV', url: 'https://usamaeltmsah.github.io/cv-download/?ref=upwork' });
  });

  it('uses refs that GoatCounter keeps as typed', () => {
    for (const c of CHANNELS) expect(c.ref).toMatch(/^[a-z]+$/);
  });
});

describe('visit length', () => {
  it('puts a duration in the right bucket, edges going to the longer one', () => {
    expect(visitBucket(0)).toBe('0-10s');
    expect(visitBucket(9.9)).toBe('0-10s');
    expect(visitBucket(10)).toBe('10-30s');
    expect(visitBucket(119)).toBe('1-2m');
    expect(visitBucket(4000)).toBe('10m-plus');
  });

  it('averages bucket counts from their midpoints', () => {
    expect(averageVisitSeconds(new Map([['0-10s', 2], ['1-2m', 2]]))).toBe(48);
    expect(averageVisitSeconds(new Map([['10m-plus', 1]]))).toBe(900);
    expect(averageVisitSeconds(new Map())).toBe(0);
  });

  it('formats durations', () => {
    expect(formatDuration(45)).toBe('45s');
    expect(formatDuration(90)).toBe('1m 30s');
    expect(formatDuration(720)).toBe('12m');
  });
});
