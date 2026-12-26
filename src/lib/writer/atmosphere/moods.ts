import { chapterPlaceholder } from "@/content/writer";

import type { Family, FamilyName } from "./families";

/** Yazı ekranının renkleri. `paper…` olanlar kâğıdın, ötekiler çevresindeki araçların. */
export type MoodColors = {
  /** Sahne yüklenene kadar ve "Hafif" düzeyde görünen düz zemin. */
  ground: string;
  panel: string;
  surface: string;
  ink: string;
  muted: string;
  edge: string;
  accent: string;
  accentSoft: string;
  button: string;
  onButton: string;
  danger: string;
  paper: string;
  paperInk: string;
  paperMuted: string;
  paperAccent: string;
};

/** Bir eserin yazı ekranı: türün ortamı ve türün kendi sözleri. */
export type Mood = Family & {
  scene: FamilyName | null;
  /** Yazı ekranı açılırken görünen cümle. */
  arrival: string;
  /** Boş bölümde duran davet. */
  opening: string;
  /** Yazar takıldığında istediği sorular. */
  questions: readonly string[];
};

/** Türü seçilmemiş, listede olmayan ya da atmosferi kapatılmış eser. */
export const calmMood: Mood = {
  tone: "day",
  scene: null,
  display: "var(--ilk-font-display)",
  arrival: "",
  opening: chapterPlaceholder,
  questions: [],
  colors: {
    ground: "#f4f4f6",
    panel: "#ffffff",
    surface: "#f8f8f9",
    ink: "#3f3d47",
    muted: "#605e69",
    edge: "#e8e8ec",
    accent: "#574a80",
    accentSoft: "#efeff2",
    button: "#3e2a70",
    onButton: "#ffffff",
    danger: "#9c2f2c",
    paper: "#ffffff",
    paperInk: "#2f2d36",
    paperMuted: "#6b6973",
    paperAccent: "#574a80",
  },
};

/** Erişilebilirlik ayarı: sözler türün kalır, sahne ve renkler yerini siyah beyaza bırakır. */
export const highContrast = (mood: Mood): Mood => ({
  ...mood,
  tone: "day",
  scene: null,
  display: calmMood.display,
  colors: {
    ground: "#ffffff",
    panel: "#ffffff",
    surface: "#ffffff",
    ink: "#000000",
    muted: "#000000",
    edge: "#000000",
    accent: "#0a1f9c",
    accentSoft: "#dfe4ff",
    button: "#000000",
    onButton: "#ffffff",
    danger: "#8f0000",
    paper: "#ffffff",
    paperInk: "#000000",
    paperMuted: "#2b2b2b",
    paperAccent: "#0a1f9c",
  },
});

const properties: Record<keyof MoodColors, string> = {
  ground: "--ground",
  panel: "--panel",
  surface: "--page",
  ink: "--ink",
  muted: "--muted",
  edge: "--edge",
  accent: "--accent",
  accentSoft: "--accent-soft",
  button: "--button",
  onButton: "--on-button",
  danger: "--danger",
  paper: "--paper",
  paperInk: "--paper-ink",
  paperMuted: "--paper-muted",
  paperAccent: "--paper-accent",
};

/** Ruhun renkleri ve başlık karakteri, stil dosyalarının okuduğu adlarla. */
export const moodStyle = ({ colors, display, tone }: Mood): Record<string, string> => ({
  ...Object.fromEntries(
    (Object.keys(properties) as (keyof MoodColors)[]).map((key) => [properties[key], colors[key]]),
  ),
  "--display": display,
  colorScheme: tone === "night" ? "dark" : "light",
});
