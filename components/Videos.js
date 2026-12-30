import { getVideos } from "@/lib/youtube";
import { niceDate } from "@/lib/rates";
import { channelSearch, site } from "@/lib/site";

const TOPICS = [
  { title: "Lenter dalne se pehle kya check karein", poster: 4, q: "lenter" },
  { title: "Bunyaad ki khudai aur sariya", poster: 1, q: "bunyaad" },
  { title: "Deewar kaise uthti hai", poster: 3, q: "deewar" },
  { title: "Finishing ka kharcha", poster: 5, q: "finishing" },
];

export default async function Videos() {
  const videos = (await getVideos()).slice(0, 7);
  const real = videos.map((v) => ({ key: v.id, title: v.title, date: v.date, also: [["Facebook", v.facebook], ["Instagram", v.instagram]].filter((x) => x[1]), href: `https://www.youtube.com/watch?v=${v.id}`, img: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg` }));
  const topics = TOPICS.map((t) => ({ key: t.q, title: t.title, href: channelSearch(t.q), img: `/house/${t.poster}.webp`, art: true }));
  // chaar se kam videos hon to baqi jagah mozu dikhate hain
  const items = real.length >= 4 ? real : [...real, ...topics].slice(0, 4);

  return (
    <section className="sec videos" id="videos">
      <div className="wrap">
        <div className="videos-head">
          <h2>Dekh kar seekhein</h2>
          <p>Har roz ek nayi video, teeno jagah. Jahan aap ko asaan lage wahin dekhein.</p>
        </div>
        <ul className="channels">
          {site.channels.map((c) => (
            <li key={c.name}><a href={c.url} target="_blank" rel="noopener"><b>{c.name}</b><span>{c.time}</span></a></li>
          ))}
        </ul>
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
              {v.also?.length > 0 && <p className="also">{v.also.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noopener">{n} par dekhein</a>)}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
