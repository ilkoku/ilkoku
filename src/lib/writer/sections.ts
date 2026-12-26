/** Bölümlerin dışında kitaba birer kez eklenebilen sayfalar, menüdeki sırasıyla. */
export const sectionKinds = [
  "title_page",
  "copyright",
  "dedication",
  "epigraph",
  "toc",
  "preface",
  "prologue",
  "epilogue",
  "acknowledgements",
  "author_bio",
] as const;

export type SectionKind = (typeof sectionKinds)[number];
export type ItemKind = SectionKind | "chapter";

export const isSectionKind = (kind: string): kind is SectionKind => (sectionKinds as readonly string[]).includes(kind);

/** Bölümlerden önce gelen sayfalar, kitaptaki sıralarıyla. */
export const openingKinds: readonly ItemKind[] = sectionKinds.slice(0, sectionKinds.indexOf("prologue") + 1);

/** İçindekiler sayfası bunların arkasına konur ve bunları listelemez. */
export const frontMatter: readonly ItemKind[] = ["title_page", "copyright", "dedication", "epigraph"];
