import Header from "@/components/Header";
import Footer from "@/components/Footer";
import GharScroll from "@/components/ghar/GharScroll";
import { ghar } from "@/data/hamara-ghar";
import "./ghar.css";

export const metadata = {
  title: "Hamara ghar, block block kar ke",
  description: "240 gaz ka asli ghar, khaali plot se tayyar ghar tak 3D mein bante hue dekhein.",
  alternates: { canonical: "/hamara-ghar" },
  // Page abhi test par hai. Jab public karna ho to yeh line hata dein aur app/sitemap.js mein link daal dein.
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">Seedha content par jayein</a>
      <Header base="/" />
      <main id="main">
        <GharScroll steps={ghar} />
        <section className="sec ghar-end">
          <div className="wrap ghar-end-grid">
            <h2>Yeh asli ghar hai, abhi ban raha hai</h2>
            <dl>
              <div><dt>Plot</dt><dd>240 gaz</dd></div>
              <div><dt>Naap</dt><dd>48 x 45 ft</dd></div>
              <div><dt>Manzil</dt><dd>Ground + 1</dd></div>
              <div><dt>Kamray</dt><dd>6, sab ke saath bathroom</dd></div>
            </dl>
            <div className="btns">
              <a className="btn btn-navy" href="/#calculator">Apne ghar ka kharcha nikalein</a>
              <a className="btn btn-ghost" href="/#checklist">Checklist dekhein</a>
            </div>
            <p className="hint">Bahar ka hissa asli design se hai. Andar ki deewarein sirf samjhane ke liye asaan ki gayi hain.</p>
          </div>
        </section>
      </main>
      <Footer base="/" />
    </>
  );
}
