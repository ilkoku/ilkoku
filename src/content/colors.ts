import type { ColorKey } from "@/lib/writer/colors";

export const colorsPage = {
  seoTitle: "Sayfa Renkleri | İlkOku",
  eyebrow: "Kişisel çalışma alanın",
  title: "Sayfa Renkleri",
  text: "Her alanın yanındaki renk dairesine dokun ve istediğin rengi seç. Hazır renk sınırı yok; tarayıcının tam renk seçicisi açılır ve değişiklikleri anında görürsün.",
  look: { title: "Hazır görünüm", text: "Gündüz ya da gece görünümünden başla, dilediğin rengi değiştir." },
  codes: "Renk koduyla gir",
  reset: "Varsayılana döndür",
  resetAll: "Tümünü varsayılana döndür",
  save: "Renkleri kaydet",
  saved: "Renklerin bu tarayıcıya kaydedildi. Yazar panelinde otomatik uygulanacak.",
  restored: "Tüm renkler İlkOku varsayılanlarına döndürüldü.",
};

type ColorLayer = { key: ColorKey; label: string; text: string };

/** Renk ayarları, etkiledikleri şeye göre üç grupta. */
export const colorGroups: { label: string; layers: ColorLayer[] }[] = [
  {
    label: "Yüzeyler",
    layers: [
      { key: "pageCanvas", label: "Genel sayfa zemini", text: "En dip katman; tüm çalışma alanının ana tuvali." },
      { key: "sidebar", label: "Sol menü zemini", text: "Yazar menüsünün ana arka planı." },
      { key: "brandSurface", label: "Logo alanı zemini", text: "Sol menüde mevcut İlkOku logosunu çevreleyen alan." },
      { key: "mainSurface", label: "Ana içerik zemini", text: "Sol menünün dışındaki ana çalışma alanı." },
      { key: "headerSurface", label: "Üst bar zemini", text: "Yazar çalışma alanının üst başlık / kullanıcı barı." },
      { key: "cardSurface", label: "Kart ve panel yüzeyi", text: "Kartlar, karşılama alanları ve açılır paneller." },
      { key: "coverSurface", label: "Eser kapağı zemini", text: "Eser kartlarında ve çalışma alanında görünen kapak yüzeyi." },
      { key: "controlSurface", label: "Form ve araç yüzeyi", text: "Yazı kutuları, seçim listeleri, sekmeler ve ikincil araçlar." },
      { key: "border", label: "Kenarlıklar", text: "Kart, menü ve kontrol ayırıcılarının rengi." },
      { key: "activeNavSurface", label: "Aktif menü zemini", text: "Seçili sol menü öğesinin arka plan rengi." },
      { key: "hover", label: "Üzerine gelme yüzeyi", text: "Fareyle üzerine gelinen açık vurgu yüzeyi." },
      { key: "progressTrack", label: "İlerleme çubuğu zemini", text: "İlerleme çubuklarının en alttaki ray rengi." },
    ],
  },
  {
    label: "Yazılar",
    layers: [
      { key: "text", label: "Ana metin", text: "Normal içerik metinlerinin ana rengi." },
      { key: "textMuted", label: "İkincil metin", text: "Açıklama, tarih ve yardımcı metinler." },
      { key: "heading", label: "Başlıklar", text: "Sayfa ve kart başlıklarının ana rengi." },
      { key: "navText", label: "Menü yazıları", text: "Aktif olmayan sol menü öğelerinin yazı rengi." },
      { key: "navMuted", label: "Menü yardımcı yazıları", text: "Menü bölüm başlıkları ve sürüm gibi ikincil metinler." },
      { key: "activeNav", label: "Aktif menü yazısı / işareti", text: "Seçili sol menü öğesinin yazısı ve göstergesi." },
      { key: "accent", label: "İkincil vurgu", text: "Rozetler ve küçük üst başlıklar." },
      { key: "coverText", label: "Eser kapağı yazısı", text: "Eser kapağı üzerindeki başlık ve metinlerin ana rengi." },
    ],
  },
  {
    label: "Düğmeler",
    layers: [
      { key: "primary", label: "Ana buton / vurgu", text: "Birincil aksiyonlar ve ana vurgu rengi." },
      { key: "primaryHover", label: "Üzerine gelinen buton", text: "Birincil butonların üzerine gelindiğindeki tonu." },
      { key: "buttonText", label: "Ana buton yazısı", text: "Birincil butonların üzerindeki metin rengi." },
    ],
  },
];
