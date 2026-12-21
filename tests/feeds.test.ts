import { describe, expect, it } from 'vitest';
import { mergePosts, parseYouTubeFeed } from '../src/lib/feeds';

describe('parseYouTubeFeed', () => {
  const xml = `<feed><title>Channel</title>
    <entry><yt:videoId>abc</yt:videoId><title>Tic &amp; Tac &lpar;AI&rpar;</title><published>2020-04-29T10:00:00+00:00</published></entry>
    <entry><yt:videoId>def</yt:videoId><title>Second</title><published>2021-01-01T00:00:00+00:00</published></entry>
    <entry><title>No id</title></entry></feed>`;

  it('extracts videos and decodes entities', () => {
    expect(parseYouTubeFeed(xml)).toEqual([
      { title: 'Tic & Tac (AI)', url: 'https://www.youtube.com/watch?v=abc', date: '2020-04-29', source: 'YouTube' },
      { title: 'Second', url: 'https://www.youtube.com/watch?v=def', date: '2021-01-01', source: 'YouTube' },
    ]);
  });
  it('returns nothing for an empty feed', () => expect(parseYouTubeFeed('')).toEqual([]));
});

describe('mergePosts', () => {
  it('sorts newest first and limits the count', () => {
    const p = (date: string) => ({ title: date, url: '', date, source: 'dev.to' as const });
    expect(mergePosts([[p('2020-01-01'), p('2023-01-01')], [p('2021-01-01')]], 2).map((x) => x.date)).toEqual(['2023-01-01', '2021-01-01']);
  });
});
