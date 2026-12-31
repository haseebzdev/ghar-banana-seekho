import localFont from "next/font/local";
import "./globals.css";
import { site } from "@/lib/site";
import { Analytics } from "@vercel/analytics/next";


const display = localFont({ src: "./fonts/anybody.woff2", weight: "100 900", variable: "--font-display", declarations: [{ prop: "font-stretch", value: "50% 150%" }] });
const body = localFont({ src: "./fonts/hanken.woff2", weight: "100 900", variable: "--font-body" });


export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Ghar Banana Seekho: ghar ka kharcha, rates aur guide, Pakistan", template: `%s | ${site.name}` },
  description: site.description,
  keywords: ["ghar banana", "grey structure rate Pakistan", "cement rate today", "sariya rate", "5 marla ghar ka kharcha", "lenter checklist", "construction calculator Pakistan"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: site.name, title: "Ghar banana hai? Pehle hisaab seekho.", description: site.description, locale: "ur_PK" },
  twitter: { card: "summary_large_image" },
  verification: { google: "7kGLmPJHI63GNuFxId6o2YjkGDhjwmZeaBLDKYRpgTo" },
};
export const viewport = { themeColor: "#0F1D33", width: "device-width", initialScale: 1 };


export default function RootLayout({ children }) {
  return (
    <html lang="ur-Latn-PK" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{if(localStorage.getItem("bara"))document.documentElement.dataset.bara="1"}catch(e){}` }} />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}

