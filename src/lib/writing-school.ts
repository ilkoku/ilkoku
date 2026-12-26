import guideIndex from "@/content/writing-school/guides.json";
import hubIndex from "@/content/writing-school/hubs.json";

export type TitledText = { title: string; text: string };

export type GuideImage = { id: string; width: number; height: number; alt: string };

export type GuideSection =
  | { type: "text"; heading: string; body: string }
  | { type: "split"; heading: string; body: string; image: GuideImage; imageSide: "left" | "right" }
  | { type: "image"; image: GuideImage; caption?: string }
  | { type: "cards" | "steps"; heading: string; intro?: string; items: TitledText[] }
  | { type: "table"; heading: string; columns: string[]; rows: string[][] }
  | { type: "quote"; quote: string; attribution: string }
  | { type: "faq"; heading: string; items: { question: string; answer: string }[] }
  | { type: "cta"; heading: string; text: string; label: string; href: string };

export type GuideIntent = {
  eyebrow: string;
  question: string;
  answer: string;
  difference: string;
  caseLabel: string;
  caseText: string;
  outputs: string[];
};

export type GuideSource = { title: string; publisher: string; url: string; purpose: string };

/** Bir rehberin tam metni: src/content/writing-school/guides/<tür>.json */
export type GuideContent = {
  seoTitle: string;
  seoDescription: string;
  summary: string;
  publishedAt?: string;
  updatedAt?: string;
  /** Hukuk, sağlık, psikoloji, finans: uzman uyarısı gösterilir. */
  expertTopic?: boolean;
  image?: GuideImage;
  intent?: GuideIntent;
  sections: GuideSection[];
  sources?: GuideSource[];
  related: string[];
  bridge?: { href: string; label: string };
};

/** Rehber listesindeki kısa kayıt; menüler ve dizinler bunu kullanır. */
export type Guide = {
  slug: string;
  label: string;
  hub: string;
  category: string;
  href: string;
  title: string;
  summary: string;
  indexed: boolean;
};

export type Hub = (typeof hubIndex)[number] & { href: string };

export const hubs: readonly Hub[] = hubIndex.map((hub) => ({ ...hub, href: `/yazarlar-icin/${hub.slug}` }));

export const guides: readonly Guide[] = guideIndex.map((guide) => ({
  ...guide,
  indexed: guide.indexed ?? false,
  category: getHub(guide.hub)?.title ?? "",
  href: `/yazarlar-icin/${guide.hub}/${guide.slug}`,
}));

export function getHub(slug: string): Hub | undefined {
  return hubs.find((hub) => hub.slug === slug);
}

export function getGuide(slug: string): Guide | undefined {
  return guides.find((guide) => guide.slug === slug);
}

export function getGuidesByHub(hubSlug: string): Guide[] {
  return guides.filter((guide) => guide.hub === hubSlug);
}

/** Verilen türlerin rehberlerini, verilen sırayla döndürür. */
export function pickGuides(slugs: readonly string[]): Guide[] {
  return slugs.map(getGuide).filter((guide) => guide !== undefined);
}

export async function loadGuideContent(slug: string): Promise<GuideContent> {
  const file: { default: GuideContent } = await import(`@/content/writing-school/guides/${slug}.json`);
  return file.default;
}

/** Rehber görselleri de kapaklar gibi veritabanındaki medya kitaplığındadır. */
export const guideImageUrl = (image: GuideImage) => `/api/media/${image.id}`;
