import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Calculator from "@/components/Calculator";
import Guide from "@/components/Guide";
import Rates from "@/components/Rates";
import Kahani from "@/components/Kahani";
import Checklists from "@/components/Checklists";
import Videos from "@/components/Videos";
import Logo from "@/components/Logo";
import { getFaq } from "@/data/faq";
import { steps } from "@/data/guide";
import { latest, material, num, rs } from "@/lib/rates";
import { nav, site, waChat } from "@/lib/site";

export const revalidate = 3600;

const TOOLS = [
  ["Kharcha", "Mera ghar kitne mein banega?", "#calculator"],
  ["Rate", "Cement aur sariya ka rate kya hai?", "#rates"],
  ["Contractor", "Thekedar se kya poochna hai?", "#checklist"],
  ["Video", "Kaam hota hua dekhna hai?", "#videos"],
];
const SOON = [
  ["Material order", "Cement, sariya aur eent aaj ke rate par, site tak."],
  ["Contractor listing", "Apne sheher ke thekedar, un ke mukammal ghar aur rates ke saath."],
  ["Services", "Naqsha, structure drawing aur site inspection."],
];

export default function Page() {
  const faq = getFaq();
  const range = (id) => `${num(material(id).marketLow)} - ${num(material(id).marketHigh)}`;
  const business = "Assalam o alaikum, Ghar Banana Seekho ke business hissay ke baare mein baat karni hai.";
  const wa = waChat(business);

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${site.url}/#site`, name: site.name, url: site.url, description: site.description, inLanguage: "ur-Latn", publisher: { "@id": `${site.url}/#org` } },
      { "@type": "Organization", "@id": `${site.url}/#org`, name: site.name, url: site.url, sameAs: [site.youtube, site.facebook, site.instagram] },
      { "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: `${f.a} ${f.more}` } })) },
      { "@type": "HowTo", name: "Ghar banane ke das qadam", inLanguage: "ur-Latn", step: steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.title, text: `${s.what} ${s.care}` })) },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <a className="skip" href="#main">Seedha content par jayein</a>
      <Header />
      <main id="main">
        <Hero
          rates={{ cement: rs(latest("cement").value), sariya: rs(latest("sariya").value), mazdoori: `Rs ${range("mazdoori")}`, grey: `Rs ${range("grey")}` }}
          stats={[
            [`${range("grey")}`, "Rupay fi sq ft, grey structure"],
            [num(latest("cement").value), "Rupay fi bori, cement"],
            ["2020 se", "Rates ka record, sources ke saath"],
          ]}
        />

        <nav className="tools" aria-label="Fori madad">
          <div className="wrap">
            {TOOLS.map(([t, d, h]) => <a key={h} href={h}><b>{t}</b><span>{d}</span></a>)}
          </div>
        </nav>

        <Calculator grey={{ low: material("grey").marketLow, high: material("grey").marketHigh }} labour={{ low: material("mazdoori").marketLow, high: material("mazdoori").marketHigh }} />
        <Guide />
        <Rates />
        <Kahani />
        <Checklists />
        <Videos />

        <section className="sec faq" id="sawal">
          <div className="wrap faq-grid">
            <h2>Sawal jawab</h2>
            <div>
              {faq.map((f, i) => (
                <details key={f.q} name="faq" open={i === 0}>
                  <summary><h3>{f.q}</h3><i aria-hidden="true" /></summary>
                  <p className="ans">{f.a}</p>
                  <p>{f.more}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="biz" id="business">
          <div className="wrap">
            <h2>Business, jald aa raha hai</h2>
            <ul>
              {SOON.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}
            </ul>
            <div className="biz-cta">
              <p>Aap supplier hain, contractor hain, ya ghar shuru karne wale hain? Abhi rabta karein, shuru mein aap ko batayenge.</p>
              <div className="btns">
                {wa ? <a className="btn btn-navy" href={wa} target="_blank" rel="noopener">WhatsApp karein</a>
                  : <a className="btn btn-navy" href={site.instagramMessage} target="_blank" rel="noopener">Instagram par message karein</a>}
                {site.email && <a className="btn btn-ghost" href={`mailto:${site.email}?subject=${encodeURIComponent("Business rabta")}`}>Email karein</a>}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <div className="foot-top">
            <div><a href="#top" className="brand"><Logo /><span>Ghar Banana Seekho</span></a>
              <p>Rates andaza hain aur sheher ke hisaab se badalte hain. Khareedne se pehle dukaan se, aur structure ke har kaam mein engineer se mashwara karein.</p></div>
            <nav aria-label="Footer menu">{nav.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
            <nav aria-label="Social">
              <a href={site.youtube} target="_blank" rel="noopener">YouTube</a>
              <a href={site.facebook} target="_blank" rel="noopener">Facebook</a>
              <a href={site.instagram} target="_blank" rel="noopener">Instagram</a>
            </nav>
          </div>
          <p className="foot-big" aria-hidden="true">Pehle hisaab, phir ghar.</p>
        </div>
      </footer>
    </>
  );
}
