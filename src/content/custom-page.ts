import type { GuideImage, GuideSection } from "@/lib/writing-school";

/** Koda dokunmadan, İçerik Yönetimi'nden açılan sayfa. */
export type CustomPage = {
  title: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  isIndexed: boolean;
  sections: GuideSection[];
};

export const emptyPage: CustomPage = {
  title: "",
  summary: "",
  seoTitle: "",
  seoDescription: "",
  isIndexed: true,
  sections: [],
};

const image: GuideImage = { id: "", width: 0, height: 0, alt: "" };

/** Eklenebilen bölüm türleri. Dolu yazılar o alanın boş bırakılamayacağını gösterir. */
export const sectionSamples: GuideSection[] = [
  { type: "text", heading: "Başlık", body: "Yazı" },
  { type: "split", heading: "Başlık", body: "Yazı", image, imageSide: "right" },
  { type: "split", heading: "Başlık", body: "Yazı", image, imageSide: "left" },
  { type: "image", image, caption: "" },
  { type: "cards", heading: "Başlık", intro: "", items: [{ title: "Kart", text: "Yazı" }] },
  { type: "steps", heading: "Başlık", intro: "", items: [{ title: "Adım", text: "Yazı" }] },
  { type: "table", heading: "Başlık", columns: ["Sütun", "Sütun"], rows: [["Hücre", "Hücre"]] },
  { type: "quote", quote: "Söz", attribution: "Kaynak" },
  { type: "faq", heading: "Başlık", items: [{ question: "Soru", answer: "Yanıt" }] },
  { type: "cta", heading: "Başlık", text: "Yazı", label: "Düğme", href: "/eserler" },
];

export const pageSample: CustomPage = {
  title: "Başlık",
  summary: "Özet",
  seoTitle: "Başlık",
  seoDescription: "Özet",
  isIndexed: true,
  sections: sectionSamples,
};
