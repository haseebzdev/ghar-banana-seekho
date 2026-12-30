// Website ki tamam settings yahan hain. Number ya link badalna ho to sirf yeh file badlein.
export const site = {
  name: "Ghar Banana Seekho",
  url: "https://ghar-banana-seekho.vercel.app",
  description:
    "Pakistan mein ghar banane ka hisaab, cement aur sariya ke rates, step by step guide aur checklists. Sab kuch asaan Roman Urdu mein.",

  // Mulk ke code ke saath, baghair + aur baghair space. Misaal: "923001234567"
  // Jab tak khali hai, website par WhatsApp ki jagah Instagram message ka button aata hai.
  whatsapp: "",
  // Misaal: "salam@example.com". Khali ho to email button nahi aata.
  email: "",

  youtube: "https://www.youtube.com/@GharBananaSeekho",
  youtubeChannelId: "UCzvmmFe9jw31Wmzoa5uAy8Q",
  facebook: "https://www.facebook.com/profile.php?id=61598036771013",
  instagram: "https://www.instagram.com/gharbananaseekho/",
  instagramMessage: "https://ig.me/m/gharbananaseekho",
  // Rozana nayi video kab aur kahan aati hai (Pakistan time)
  channels: [
    { name: "YouTube", time: "Roz shaam 7:30", url: "https://www.youtube.com/@GharBananaSeekho" },
    { name: "Facebook", time: "Roz shaam 7:32", url: "https://www.facebook.com/profile.php?id=61598036771013" },
    { name: "Instagram", time: "Roz shaam 7:32", url: "https://www.instagram.com/gharbananaseekho/" },
  ],
};

export const nav = [
  ["Home", "#top"],
  ["Calculator", "#calculator"],
  ["Guide", "#guide"],
  ["Rates Archive", "#rates"],
  ["Checklist", "#checklist"],
  ["Videos", "#videos"],
  ["Sawal Jawab", "#sawal"],
  ["Business", "#business"],
];

export const channelSearch = (q) => `${site.youtube}/search?query=${encodeURIComponent(q)}`;
export const waShare = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
export const waChat = (text) =>
  site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}` : null;
