# Ghar Banana Seekho

Next.js website. Node 20.9 ya us se naya chahiye.

## Chalana

```
npm install
npm run dev
```

Phir browser mein http://localhost:3000 kholein.

## Vercel par lagana

1. Is folder ki tamam files GitHub repo `haseebzdev/ghar-banana-seekho` mein daal dein. `node_modules` aur `.next` na dalein.
2. Vercel project ki Settings mein Framework Preset **Next.js** ho, aur Output Directory khali ho. Purani site static HTML thi to yeh zaroor check karein.
3. Purani `index.html`, `vercel.json` wagera repo se hata dein.
4. Push karte hi Vercel khud deploy kar deta hai.

## Pehle din yeh bharna hai

`lib/site.js`

- `whatsapp`: number mulk ke code ke saath, misaal `923001234567`
- `email`: business wala email

Jab tak yeh khali hain, Business hissay mein sirf Instagram message ka button aata hai.

## Rozana rate update

`data/rates.json` mein us cheez ke `points` ke aakhir mein ek line barhayein:

```
{ "date": "2027-01-02", "value": 1560, "source": "PBS", "url": "https://..." }
```

Pichli line ke aakhir mein comma zaroor lagayein. `low` aur `high` dena zaroori nahi. Hero, graph, muqabla aur sawal jawab khud update ho jate hain. Bazaar ki range `marketLow` aur `marketHigh` se badalti hai.

GitHub ki website par hi file edit kar ke Commit karein to Vercel khud deploy karta hai.

## Videos

Channel ki nayi videos YouTube feed se khud aati hain, har ghante. Agar feed na chale to `data/videos.json` mein khud likh dein:

```
[{ "id": "VIDEO_ID", "title": "Video ka naam", "date": "2026-12-30" }]
```

Isi mein `facebook` aur `instagram` ke post link bhi dal sakte hain, phir video ke neeche teeno jagah ke link aate hain.

Guide ke kisi step par khaas video lagani ho to `data/guide.js` mein us ke `video` mein ID likhein.

## Baqi matn

- `data/kahani.js`: mehngai ki kahani
- `data/checklists.js`: teeno checklists
- `data/faq.js`: sawal jawab
- `public/logo.webp`, `app/icon.png`, `app/apple-icon.png`: logo
- `components/house/scene.js`: homepage wala 3D ghar
- `data/hamara-ghar.js`: "Hamara ghar" page ka matn
- `components/ghar/scene.js`: "Hamara ghar" ka 3D

Fonts: Anybody aur Hanken Grotesk, dono SIL Open Font License.

## Hamara ghar page

`/hamara-ghar` abhi test par hai: homepage se link nahi, Google mein nahi aata. Public karne ke liye `app/hamara-ghar/page.js` se `robots` wali line hatayein, `app/sitemap.js` mein page dalein aur homepage par link lagayein.
