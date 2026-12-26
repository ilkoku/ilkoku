export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://ilkoku.com"
).replace(/\/+$/, "");

export const brand = {
  name: "İlkOku",
  positioning: "Dijital Yazar Platformu",
  slogan: "İlk cümle, ilk okurun, ilk adımın.",
  shortSlogan: "İlk cümle, ilk adım",
  title: "İlkOku | Dijital Yazar Platformu – İlk cümle, ilk adım",
  description:
    "Yazarları, okurları, editörleri ve yayınevlerini buluşturan dijital platform",
  socialImage: "/og/ilkoku-paylasim.webp",
  generalEmail: "ilkoku@ilkoku.com",
  supportEmail: "destek@ilkoku.com",
  socialLinks: [
    { id: "x", label: "X", href: "https://x.com/ilkokucom", handle: "@ilkokucom" },
    { id: "instagram", label: "Instagram", href: "https://www.instagram.com/ilkokucom/", handle: "@ilkokucom" },
    { id: "youtube", label: "YouTube", href: "https://www.youtube.com/@ilkokucom", handle: "@ilkokucom" },
    { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/ilkoku-com-58021a428/", handle: "İlkOku.com" },
    { id: "facebook", label: "Facebook", href: "https://www.facebook.com/profile.php?id=61596595209136", handle: "İlkOku.com" },
  ],
} as const;
