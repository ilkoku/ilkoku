/** Bir sayfada bulunabilecek sorunlar; `advice` arama sonucunu engellemez, yalnız iyileştirme önerir. */
export const problems = {
  unreachable: "error",
  status: "error",
  noindex: "error",
  noTitle: "error",
  longTitle: "advice",
  noDescription: "error",
  longDescription: "advice",
  shortDescription: "advice",
  noCanonical: "error",
  otherCanonical: "error",
  headings: "error",
  imagesWithoutAlt: "advice",
  brokenData: "error",
} as const satisfies Record<string, "error" | "advice">;

export type Problem = { code: keyof typeof problems; detail?: string };

export type SeoPage = {
  path: string;
  status: number | null;
  title: string;
  description: string;
  canonical: string;
  headings: string[];
  imageCount: number;
  /** Sayfadaki yapılandırılmış verinin türleri, ör. Book. */
  dataTypes: string[];
  /** Aynı sitedeki hedefler, yinelenmeden. */
  links: string[];
  problems: Problem[];
};

export type LinkCheck = { path: string; status: number | null };
export type BrokenLink = LinkCheck & { sources: string[] };

export const isError = ({ code }: Problem) => problems[code] === "error";
export const hasError = ({ problems }: SeoPage) => problems.some(isError);

/** Tarananlar dışında kalan bağlantı hedefleri ve onlara bağlanan sayfalar. */
export function outsideTargets(pages: SeoPage[]) {
  const scanned = new Set(pages.map(({ path }) => path));
  const targets = new Map<string, string[]>();
  for (const { path, links } of pages) {
    for (const link of links) {
      if (!scanned.has(link)) targets.set(link, [...(targets.get(link) ?? []), path]);
    }
  }
  return targets;
}

/** Taranan hiçbir başka sayfadan bağlantı almayanlar; ana sayfa sayılmaz. */
export const unlinkedPages = (pages: SeoPage[]) =>
  pages.filter(({ path }) => path !== "/" && !pages.some((page) => page.path !== path && page.links.includes(path)));

/** Aynı başlığı paylaşan sayfa kümeleri. */
export const sharedTitles = (pages: SeoPage[]) =>
  [
    ...Map.groupBy(
      pages.filter(({ title }) => title),
      ({ title }) => title,
    ),
  ].filter(([, group]) => group.length > 1);

export const chunk = <Item>(items: Item[], size: number) =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size));

/** Bir istekte taranan sayfa sayısı; sunucuyu yormayacak kadar küçük. */
export const batchSize = 4;
