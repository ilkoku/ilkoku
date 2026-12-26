import editingIndex from "@/content/lessons/editing.json";
import readingIndex from "@/content/lessons/reading.json";

export type TitledText = { title: string; text: string };
export type LinkItem = { label: string; href: string };

export type LessonBlock =
  | {
      type: "cards";
      columns: number;
      /** Kutuların üstüne sırasıyla "Aşama 1", "Aşama 2" yazılır */
      numbering?: "stage";
      surface?: "sand";
      items: TitledText[];
    }
  | { type: "list"; columns?: number; items: string[] }
  | { type: "questions"; items: string[] }
  | {
      type: "comparison";
      weakLabel: string;
      strongLabel: string;
      items: { title: string; weak: string; strong: string }[];
    }
  /** Aynı işin önce zayıf, sonra güçlü yapılmış hâli. */
  | { type: "versus"; items: { label: string; text: string; note?: string }[] }
  | { type: "note"; title?: string; night?: boolean; text: string }
  | ({ type: "link" } & LinkItem)
  | { type: "actions"; items: LinkItem[] };

export type LessonSection = {
  tone: "white" | "cream" | "lavender" | "violet" | "amber" | "indigo" | "night";
  eyebrow: string;
  title?: string;
  text?: string[];
  blocks?: LessonBlock[];
};

export type LessonIntent = {
  eyebrow: string;
  question: string;
  answer: string;
  caseLabel: string;
  caseText: string;
  outputsLabel: string;
  outputs: string[];
};

/** Bir eğitimin tam metni: src/content/lessons/<okul>/<eğitim>.json */
export type LessonContent = {
  seoTitle: string;
  seoDescription: string;
  updatedAt?: string;
  lead: string;
  summary: string;
  highlights?: string[];
  principle?: string;
  intent?: LessonIntent;
  /** pair: geniş ekranda yan yana duran iki bölüm. */
  sections: (LessonSection | { pair: LessonSection[] })[];
  next?: LinkItem & { reason: string };
};

type LessonSummary = { slug: string; title: string; summary: string };

export type Lesson = LessonSummary & { href: string };

export type SchoolId = "reading" | "editing";

export type School = {
  id: SchoolId;
  name: string;
  menuTitle: string;
  home: { name: string; path: string };
  lessons: readonly Lesson[];
};

function withPaths(index: readonly LessonSummary[], base: string): Lesson[] {
  return index.map((lesson) => ({ ...lesson, href: `${base}/${lesson.slug}` }));
}

export const readingSchool: School = {
  id: "reading",
  name: "Okurluk Okulu",
  menuTitle: "Okur Eğitimleri",
  home: { name: "Okurlar İçin", path: "/okurlar-icin" },
  lessons: withPaths(readingIndex, "/okurlar-icin"),
};

export const editingSchool: School = {
  id: "editing",
  name: "Editörlük Okulu",
  menuTitle: "Editör Eğitimleri",
  home: { name: "Editörler İçin", path: "/editorler-icin" },
  lessons: withPaths(editingIndex, "/editorler-icin/egitim"),
};

export function getLesson(school: School, slug: string): Lesson | undefined {
  return school.lessons.find((lesson) => lesson.slug === slug);
}

export async function loadLessonContent(school: School, slug: string): Promise<LessonContent> {
  const file: { default: LessonContent } = await import(`@/content/lessons/${school.id}/${slug}.json`);
  return file.default;
}
