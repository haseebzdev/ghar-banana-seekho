import { latest, rs, lakh, niceDate, material } from "@/lib/rates";

// Pehli line = seedha jawab, number ke saath. Rates rates.json se khud update hote hain.
export function getFaq() {
  const g = material("grey");
  const l = material("mazdoori");
  const c = latest("cement");
  const s = latest("sariya");
  return [
    {
      q: "5 marla ghar ka grey structure kitne mein banta hai?",
      a: `Taqreeban ${lakh(1800 * 3000)}, agar covered area 1,800 sq ft aur rate Rs 3,000 ho.`,
      more: `Rate ${rs(g.marketLow)} se ${rs(g.marketHigh)} per sq ft tak jata hai, is liye wohi ghar ${lakh(1800 * g.marketLow)} se ${lakh(1800 * g.marketHigh)} mein ban sakta hai. Is mein finishing shamil nahi.`,
    },
    {
      q: "10 marla ka grey structure kitne ka hai?",
      a: `Taqreeban ${lakh(3300 * 3000)}, agar covered area 3,300 sq ft aur rate Rs 3,000 ho.`,
      more: "Double storey ghar ka covered area dono manzilon ko mila kar banta hai. Apna area calculator mein dal kar check karein.",
    },
    {
      q: "Aaj cement ki bori ka rate kya hai?",
      a: `${rs(c.value)} ki 50 kg bori, ${niceDate(c.date)} ka poore Pakistan ka average.`,
      more: `Bazaar mein brand aur sheher ke hisaab se ${rs(material("cement").marketLow)} se ${rs(material("cement").marketHigh)} tak milti hai. Order se pehle dukaan se confirm karein.`,
    },
    {
      q: "Sariya ka rate kitna hai?",
      a: `${rs(s.value)} per kilo ke qareeb, ${niceDate(s.date)} ke rate ke hisaab se.`,
      more: "Ek ton 1,000 kilo ka hota hai. Hamesha wazan karwa kar lein, sirf ginti par na lein.",
    },
    {
      q: "Mistri ya thekedar ki mazdoori kitni hai?",
      a: `Grey structure ke liye ${rs(l.marketLow)} se ${rs(l.marketHigh)} per sq ft, sirf labour.`,
      more: "Is mein material shamil nahi. Shuttering thekedar ki hai ya aap ki, yeh pehle pooch lein.",
    },
    {
      q: "Mistri ko kitna advance dena chahiye?",
      a: "Pehle 2 se 3 din ki mazdoori kafi hai.",
      more: "Jitna kaam hota jaye utne paise dein, aur aakhri payment kaam check kar ke. Poori list checklist wale hissay mein hai.",
    },
    {
      q: "Lenter ko kitne din pani dena chahiye?",
      a: "Kam se kam 7 din, garmi mein is se bhi zyada.",
      more: "Chhat ke kinare mitti ya cement se rok kar pani khara kar dein, yeh sab se asaan hai. Shuttering kholne ka waqt engineer se poochein.",
    },
  ];
}
