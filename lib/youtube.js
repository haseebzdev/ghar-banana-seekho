import { site } from "./site";
import manual from "@/data/videos.json";

const decode = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

export function parseFeed(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
    .map(([, e]) => ({
      id: e.match(/<yt:videoId>([\w-]+)<\/yt:videoId>/)?.[1],
      title: decode(e.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ""),
      date: e.match(/<published>(\d{4}-\d{2}-\d{2})/)?.[1],
    }))
    .filter((v) => v.id && v.title);
}

/* Channel ki nayi videos khud aa jati hain (har ghante refresh).
   YouTube jawab na de to data/videos.json wali videos dikhti hain. */
export async function getVideos() {
  const url =
    process.env.YOUTUBE_FEED_URL ||
    `https://www.youtube.com/feeds/videos.xml?channel_id=${site.youtubeChannelId}`;
  try {
    const res = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
    if (!res.ok) return manual;
    const list = parseFeed(await res.text());
    return list.length ? list : manual;
  } catch {
    return manual;
  }
}
