import { getVideos } from "@/lib/youtube";
import { niceDate } from "@/lib/rates";
import { channelSearch, site } from "@/lib/site";

const TOPICS = [
  { title: "Lenter dalne se pehle kya check karein", poster: 4, q: "lenter" },
  { title: "Neev ki khudai aur sariya", poster: 1, q: "neev" },
  { title: "Deewar ki chunai", poster: 3, q: "deewar" },
  { title: "Finishing ka kharcha", poster: 5, q: "finishing" },
];

export default async function Videos() {
  const videos = (await getVideos()).slice(0, 7);
  const items = videos.length
    ? videos.map((v) => ({ key: v.id, title: v.title, date: v.date, href: `https://www.youtube.com/watch?v=${v.id}`, img: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` }))
    : TOPICS.map((t) => ({ key: t.q, title: t.title, href: channelSearch(t.q), img: `/house/${t.poster}.webp`, art: true }));

  return (
    <section className="sec videos" id="videos">
      <div className="wrap">
        <div className="videos-head">
          <h2>Dekh kar seekhein</h2>
          <p>Roz {site.videoTime} nayi video. Jahan aap dekhte hain, wahin follow karein.</p>
          <div className="btns">
            <a className="btn btn-navy" href={site.youtube} target="_blank" rel="noopener">YouTube</a>
            <a className="btn btn-ghost" href={site.facebook} target="_blank" rel="noopener">Facebook</a>
            <a className="btn btn-ghost" href={site.instagram} target="_blank" rel="noopener">Instagram</a>
          </div>
        </div>
        <ul className="vgrid" data-n={items.length}>
          {items.map((v) => (
            <li key={v.key}>
              <a href={v.href} target="_blank" rel="noopener">
                <span className="thumb" data-art={v.art}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={v.img} alt="" loading="lazy" width="480" height="360" />
                  <svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="4" /><path d="M18 14l17 10-17 10z" /></svg>
                </span>
                <b>{v.title}</b>
                {v.date && <time dateTime={v.date}>{niceDate(v.date)}</time>}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
