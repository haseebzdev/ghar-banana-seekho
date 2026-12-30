import Logo from "./Logo";
import { nav, site } from "@/lib/site";

export default function Footer({ base = "" }) {
  return (
      <footer className="foot">
        <div className="wrap">
          <div className="foot-top">
            <div><a href={base || "#top"} className="brand"><Logo /><span>Ghar Banana Seekho</span></a>
              <p>Rates andaza hain aur sheher ke hisaab se badalte hain. Khareedne se pehle dukaan se pooch lein, aur structure ka har kaam engineer ko dikha kar karein.</p></div>
            <nav aria-label="Footer menu">{nav.map(([t, h]) => <a key={h} href={base + h}>{t}</a>)}</nav>
            <nav aria-label="Social">
              <a href={site.youtube} target="_blank" rel="noopener">YouTube</a>
              <a href={site.facebook} target="_blank" rel="noopener">Facebook</a>
              <a href={site.instagram} target="_blank" rel="noopener">Instagram</a>
            </nav>
          </div>
          <p className="foot-big" aria-hidden="true">Pehle hisaab, phir ghar.</p>
        </div>
      </footer>
  );
}
