/** Biçimi aynı kalan metin parçası ya da kitapta yeni bir sayfanın başladığı yer. */
export type Run = { text: string; bold?: boolean; italic?: boolean; underline?: boolean; size?: number } | { page: number };

export type Paragraph = {
  /** İlk harfinin yazarın metnindeki sırası. */
  start: number;
  runs: Run[];
  style?: "heading" | "subheading" | "quote";
  align?: "left" | "center" | "right";
  indent?: number;
  /** İlk satır içeriden başlar. */
  firstLine?: boolean;
  /** Madde işareti ya da sıra numarası. */
  marker?: string;
  /** Altındaki boş satır sayısı. */
  gap: number;
};

/** Yazarın yayınladığı sayfanın ölçüsü ve yazısı; sayfa genişliğine oranlanır. */
export type AuthorPage = {
  width: number;
  height: number;
  first: { left: number; top: number; width: number; height: number };
  next: { left: number; top: number; width: number; height: number };
  font: "typewriter" | "serif" | "sans";
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
};

/** Kitabın içindekiler sırasındaki bir parçası: bölüm ya da önsöz gibi özel sayfa. */
export type BookItem = {
  id: string;
  /** Bölüm numarası; özel sayfalarda boş. */
  chapter: number | null;
  label: string;
  title: string;
  path: string;
  /** Yazarın sayfa düzenindeki ilk sayfa; düzen kaydedilmemişse boş. */
  startPage: number | null;
  isContents: boolean;
  isLocked: boolean;
  /** Kişisel işaretlerin bağlandığı kimlik; bölümün kitaptaki yeri değişse de aynı kalır. */
  marksId: string;
};

export type Book = {
  slug: string;
  title: string;
  author: string;
  coverUrl: string | null;
  genre: string | null;
  totalPages: number | null;
  items: BookItem[];
};

export type Manuscript = { item: BookItem; paragraphs: Paragraph[]; authorPage: AuthorPage | null };
