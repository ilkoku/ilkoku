import { searchText } from "@/lib/search-text";
import { slugify } from "@/lib/slug";
import { guides } from "@/lib/writing-school";

export type * from "./types";

/** Aranan metin alanlardan birinde geçiyor mu? */
export const matches = (search: string | undefined, ...fields: (string | null | undefined)[]) =>
  !search || fields.some((field) => field && searchText(field).includes(searchText(search)));

/** Türler Yazarlık Okulu'nun sırasıyla dizilir. */
export const genreLabels = guides.map((guide) => guide.label);

export const isGenre = (genre: string, label: string) => searchText(genre) === searchText(label);

const testSlugs = ["yeni-test209-30820c6a", "test2-7b0fbe47"];

/** Deneme ve demo eserleri adresiyle açılır ama açık listelere ve arama motorlarına girmez. */
export const isDiscoverable = (slug: string) => !testSlugs.includes(slug) && !slug.startsWith("demo-");

/** Listede olmayan türler ile açık listelere girmeyen eserlerin türü bağlantısız gösterilir; tür sayfaları olmayabilir. */
export const genrePath = ({ slug, genre }: { slug: string; genre: string }) =>
  isDiscoverable(slug) && genreLabels.some((label) => isGenre(genre, label)) ? `/turler/${slugify(genre)}` : undefined;
