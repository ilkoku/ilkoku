import type { MoodColors } from "./moods";

/** Türlerin paylaştığı 14 ortam: arkadaki sahne, renkler ve başlık karakteri. */
export type Family = {
  /** Açık renkli mi, akşam ışığında mı? Tarayıcının kendi öğeleri buna göre çizilir. */
  tone: "day" | "night";
  /** Başlığın ve karşılama cümlesinin yazı karakteri (components/writer/atmosphere/fonts.ts). */
  display: string;
  colors: MoodColors;
};

const dayButton = { button: "#3e2a70", onButton: "#ffffff", danger: "#a3221b" };
const nightButton = { button: "#ece7f9", onButton: "#3e2a70", danger: "#ffc2b8" };

/** Tetikte olma: yağmurlu cam, arkasında şehir ışıkları. */
const rainyWindow: Family = {
  tone: "night",
  display: "var(--mood-condensed)",
  colors: {
    ground: "#465467",
    panel: "#364355",
    surface: "#435165",
    ink: "#f3f1ec",
    muted: "#c3cad4",
    edge: "#55637a",
    accent: "#f2c48d",
    accentSoft: "#4f5365",
    ...nightButton,
    paper: "#f6f0e4",
    paperInk: "#2a2723",
    paperMuted: "#746a5b",
    paperAccent: "#a3552a",
  },
};

/** Ürperti: sisin içinde uzak bir ev. */
const mistyHouse: Family = {
  tone: "day",
  display: "var(--mood-gothic)",
  colors: {
    ground: "#c0c9d6",
    panel: "#f4f6f9",
    surface: "#e8ecf2",
    ink: "#2f3947",
    muted: "#5b6675",
    edge: "#d3dae3",
    accent: "#46607c",
    accentSoft: "#dde5ee",
    ...dayButton,
    paper: "#f7f7f4",
    paperInk: "#2a2e35",
    paperMuted: "#6b717b",
    paperAccent: "#46607c",
  },
};

/** Merak ve uzaklık: yörüngeden bir gezegen. */
const orbit: Family = {
  tone: "night",
  display: "var(--mood-technical)",
  colors: {
    ground: "#33427a",
    panel: "#2a3768",
    surface: "#36457c",
    ink: "#f1f4ff",
    muted: "#bdc8ea",
    edge: "#475793",
    accent: "#a8def0",
    accentSoft: "#40558c",
    ...nightButton,
    paper: "#f1f4f9",
    paperInk: "#222a3d",
    paperMuted: "#626c85",
    paperAccent: "#2b6c94",
  },
};

/** Büyü: şafakta yaşlı bir orman. */
const lightForest: Family = {
  tone: "night",
  display: "var(--mood-carved)",
  colors: {
    ground: "#5d7350",
    panel: "#35492f",
    surface: "#42583b",
    ink: "#f4f3e4",
    muted: "#c9d4bb",
    edge: "#56704c",
    accent: "#f0d38a",
    accentSoft: "#456040",
    ...nightButton,
    paper: "#fbf8ea",
    paperInk: "#2b2e22",
    paperMuted: "#6f7360",
    paperAccent: "#5a6b22",
  },
};

/** Yakınlık: duvara vuran sabah ışığı. */
const morningWindow: Family = {
  tone: "day",
  display: "var(--mood-letter)",
  colors: {
    ground: "#f3ddd2",
    panel: "#fff8f4",
    surface: "#fbeee8",
    ink: "#4b3139",
    muted: "#7f5f68",
    edge: "#edd8cf",
    accent: "#a83f61",
    accentSoft: "#f8e0e0",
    ...dayButton,
    paper: "#fffbf7",
    paperInk: "#3a2a2e",
    paperMuted: "#86696f",
    paperAccent: "#a83f61",
  },
};

/** İçe dönüş: akşam odası, tek lamba. */
const eveningLamp: Family = {
  tone: "day",
  display: "var(--mood-letter)",
  colors: {
    ground: "#dcc0a2",
    panel: "#fff9f1",
    surface: "#f8ecdd",
    ink: "#46342a",
    muted: "#7a6250",
    edge: "#ebdac5",
    accent: "#99511f",
    accentSoft: "#f6e3cc",
    ...dayButton,
    paper: "#fffaf2",
    paperInk: "#33291f",
    paperMuted: "#7c6b59",
    paperAccent: "#99511f",
  },
};

/** Geçmişe tanıklık: eski bir çalışma odası. */
const oldStudy: Family = {
  tone: "day",
  display: "var(--mood-antique)",
  colors: {
    ground: "#c3c9b0",
    panel: "#faf8ee",
    surface: "#f0eddd",
    ink: "#3d392a",
    muted: "#6b6651",
    edge: "#dfdbc4",
    accent: "#7a5320",
    accentSoft: "#ece4cb",
    ...dayButton,
    paper: "#fbf6e7",
    paperInk: "#332d20",
    paperMuted: "#776d58",
    paperAccent: "#7a5320",
  },
};

/** Yola çıkma: sabah vakti dağ geçidi. */
const openRoad: Family = {
  tone: "day",
  display: "var(--mood-road)",
  colors: {
    ground: "#cbd7e6",
    panel: "#ffffff",
    surface: "#f0f4f9",
    ink: "#293c50",
    muted: "#566a7f",
    edge: "#d8e1eb",
    accent: "#a84a1c",
    accentSoft: "#fbe6d8",
    ...dayButton,
    paper: "#fffdf9",
    paperInk: "#2a333d",
    paperMuted: "#687482",
    paperAccent: "#a84a1c",
  },
};

/** Oyun: kâğıttan kesilmiş bir gün. */
const paperDay: Family = {
  tone: "day",
  display: "var(--mood-round)",
  colors: {
    ground: "#cfe6f3",
    panel: "#ffffff",
    surface: "#eff7fc",
    ink: "#27405a",
    muted: "#56708a",
    edge: "#d3e4ef",
    accent: "#b3470f",
    accentSoft: "#ffe9d6",
    ...dayButton,
    paper: "#fffefa",
    paperInk: "#2b3a48",
    paperMuted: "#617485",
    paperAccent: "#b3470f",
  },
};

/** Neşe ve enerji: ışıkları yeni yanan sokak. */
const livelyStreet: Family = {
  tone: "night",
  display: "var(--mood-street)",
  colors: {
    ground: "#7f6293",
    panel: "#4f4377",
    surface: "#5d5088",
    ink: "#fdf6ff",
    muted: "#d9cdeb",
    edge: "#6f619b",
    accent: "#ffc98f",
    accentSoft: "#5b4e86",
    ...nightButton,
    paper: "#fffaf5",
    paperInk: "#322a40",
    paperMuted: "#756b85",
    paperAccent: "#b03a6b",
  },
};

/** Kare kare düşünme: hazır bir çizim masası. */
const drawingTable: Family = {
  tone: "day",
  display: "var(--mood-hand)",
  colors: {
    ground: "#ecd6b9",
    panel: "#fffdf9",
    surface: "#fbf2e5",
    ink: "#3a3340",
    muted: "#6f6470",
    edge: "#eddfcb",
    accent: "#b23c2a",
    accentSoft: "#fde4dc",
    ...dayButton,
    paper: "#ffffff",
    paperInk: "#2d2a32",
    paperMuted: "#736d7a",
    paperAccent: "#b23c2a",
  },
};

/** Sesini duyma: perde açılmadan önceki sahne. */
const stageLight: Family = {
  tone: "night",
  display: "var(--mood-script)",
  colors: {
    ground: "#7d3f48",
    panel: "#5a2733",
    surface: "#6a3240",
    ink: "#fdf1ea",
    muted: "#e3c5c2",
    edge: "#824753",
    accent: "#f5c987",
    accentSoft: "#7a3c49",
    ...nightButton,
    paper: "#fcf6ec",
    paperInk: "#30262a",
    paperMuted: "#7b6b6c",
    paperAccent: "#9a2f3f",
  },
};

/** Sakin düşünme: aydınlık bir okuma salonu. */
const library: Family = {
  tone: "day",
  display: "var(--mood-book)",
  colors: {
    ground: "#e4d8c5",
    panel: "#fffdf8",
    surface: "#f6f0e4",
    ink: "#3a3327",
    muted: "#6c6352",
    edge: "#e6dcca",
    accent: "#3d6a43",
    accentSoft: "#e3ecdc",
    ...dayButton,
    paper: "#fffefa",
    paperInk: "#2d2a24",
    paperMuted: "#706a5e",
    paperAccent: "#3d6a43",
  },
};

/** Açık zihin: gün ışığı alan ferah bir stüdyo. */
const brightStudio: Family = {
  tone: "day",
  display: "var(--ilk-font-display)",
  colors: {
    ground: "#e6eaf1",
    panel: "#ffffff",
    surface: "#f4f6fa",
    ink: "#343a4e",
    muted: "#626a80",
    edge: "#dde2ec",
    accent: "#5d43cc",
    accentSoft: "#ebe7fa",
    ...dayButton,
    paper: "#ffffff",
    paperInk: "#2b3040",
    paperMuted: "#6d7488",
    paperAccent: "#5d43cc",
  },
};

export const families = {
  rainyWindow,
  mistyHouse,
  orbit,
  lightForest,
  morningWindow,
  eveningLamp,
  oldStudy,
  openRoad,
  paperDay,
  livelyStreet,
  drawingTable,
  stageLight,
  library,
  brightStudio,
};

export type FamilyName = keyof typeof families;
