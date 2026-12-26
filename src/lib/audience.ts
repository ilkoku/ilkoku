import { absoluteUrl, breadcrumbs, website } from "@/lib/structured-data";

/** Nasıl Çalışır, Yazarlar, Editörler ve Yayınevleri İçin sayfalarının ortak veri biçimi. */
export type RoleName = "writer" | "reader" | "editor" | "publisher";

export type Action = { label: string; href: string };

export type AudiencePage = {
  path: string;
  title: string;
  /** Büyük başlığın satırları; belirtilmezse yalnız son sözcük alta iner. */
  titleLines?: readonly string[];
  seoTitle: string;
  seoDescription: string;
  updatedAt: string;
  showUpdatedAt?: boolean;
  eyebrow: string;
  summary: string;
  primary: Action;
  secondary: Action;
  proof: readonly { strong: string; text: string }[];
  image: {
    src: string;
    alt: string;
    focalPoint: string;
    captions: readonly { role: RoleName; label: string }[];
  };
  /** Açılışın altındaki hızlı menü. */
  sections: readonly { id: string; label: string }[];
  promise: { role: RoleName; title: string; body: readonly string[] };
};

/** Paragraflar; iç içe dizi madde listesidir. */
export type Body = readonly (string | readonly string[])[];

export type Topic = {
  role: RoleName;
  label?: string;
  title: string;
  body: Body;
  link?: Action;
  night?: boolean;
};

/** Bölüm başlığı olmadan duran büyük başlıklı kart. */
export type Statement = Omit<Topic, "role"> & { id?: string; role?: RoleName };

export type TopicGroup = {
  id: string;
  layout: "three" | "two" | "wideFirst";
  tinted?: boolean;
  /** Simgesi sağ üstte duran, daha sıkı kartlar. */
  compact?: boolean;
  eyebrow: string;
  title: string;
  text: string;
  topics: readonly Topic[];
  /** Kartların altında tam genişlikte duran sonuç kutusu. */
  closing?: Topic;
};

export type ActionPanel = {
  id?: string;
  role: RoleName;
  label: string;
  title: string;
  body: Body;
  primary?: Action;
  secondary?: Action;
};

export function audienceStructuredData(page: AudiencePage) {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: page.title,
      description: page.seoDescription,
      inLanguage: "tr-TR",
      url: absoluteUrl(page.path),
      dateModified: page.updatedAt,
      primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl(page.image.src) },
      isPartOf: website,
    },
    breadcrumbs([{ name: page.title, path: page.path }]),
  ];
}
