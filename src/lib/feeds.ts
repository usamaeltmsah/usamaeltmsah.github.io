/** Pure parsers for the build-time feeds, kept separate from fetching so they can be tested. */

export type Post = { title: string; url: string; date: string; source: 'dev.to' | 'YouTube' };

const ENTITIES: Record<string, string> = { '&amp;': '&', '&quot;': '"', '&#39;': "'", '&apos;': "'", '&lt;': '<', '&gt;': '>', '&lpar;': '(', '&rpar;': ')' };
const decode = (s: string) => s.replace(/&(amp|quot|#39|apos|lt|gt|lpar|rpar);/g, (m) => ENTITIES[m] ?? m);

/** Extracts videos from a YouTube channel Atom feed. */
export function parseYouTubeFeed(xml: string): Post[] {
  const out: Post[] = [];
  for (const entry of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const body = entry[1];
    const id = body.match(/<yt:videoId>(.*?)<\/yt:videoId>/)?.[1];
    const title = body.match(/<title>(.*?)<\/title>/)?.[1];
    const published = body.match(/<published>(.*?)<\/published>/)?.[1];
    if (!id || !title) continue;
    out.push({ title: decode(title), url: `https://www.youtube.com/watch?v=${id}`, date: published?.slice(0, 10) ?? '', source: 'YouTube' });
  }
  return out;
}

/** Newest first, at most `limit` items. */
export function mergePosts(lists: Post[][], limit = 6): Post[] {
  return lists.flat().sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
}
