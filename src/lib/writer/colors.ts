import { z } from "zod";

/** Yazar alanının iki hazır görünümü. Yazar birinden başlar, istediği rengi değiştirir. */
export const looks = { day: "Gündüz", night: "Gece" };
export type Look = keyof typeof looks;

/** Değiştirilebilen renkler; anahtarlar canlıdaki kayıtla aynıdır. */
const nightColors = {
  pageCanvas: "#16141D",
  sidebar: "#16141D",
  brandSurface: "#16141D",
  mainSurface: "#16141D",
  headerSurface: "#16141D",
  cardSurface: "#1C1925",
  coverSurface: "#2A2636",
  controlSurface: "#211E2B",
  border: "#34303F",
  text: "#E9E6F0",
  textMuted: "#ABA6B8",
  heading: "#F1EFF6",
  navText: "#ABA6B8",
  navMuted: "#ABA6B8",
  activeNav: "#D5CAF6",
  activeNavSurface: "#2A2538",
  hover: "#252130",
  primary: "#C3B5EE",
  primaryHover: "#D5CAF6",
  buttonText: "#1D1730",
  accent: "#B8ADD6",
  coverText: "#E9E6F0",
  progressTrack: "#34303F",
};

export type ColorKey = keyof typeof nightColors;
export type Colors = Record<ColorKey, string>;

const dayColors: Colors = {
  pageCanvas: "#FFFFFF",
  sidebar: "#FFFFFF",
  brandSurface: "#FFFFFF",
  mainSurface: "#FFFFFF",
  headerSurface: "#FFFFFF",
  cardSurface: "#FFFFFF",
  coverSurface: "#EBEBEF",
  controlSurface: "#F8F8F9",
  border: "#E8E8EC",
  text: "#3F3D47",
  textMuted: "#605E69",
  heading: "#3F3D47",
  navText: "#605E69",
  navMuted: "#605E69",
  activeNav: "#3E2A70",
  activeNavSurface: "#F1F0F4",
  hover: "#F4F4F6",
  primary: "#3E2A70",
  primaryHover: "#523A8F",
  buttonText: "#FFFFFF",
  accent: "#5E5873",
  coverText: "#3F3D47",
  progressTrack: "#E8E8EC",
};

/** Gündüz görünümünün ilk, parlak beyaz ve lavanta hali; sürüm taşımayan kayıtlarda bulunur. */
const formerDayColors: Colors = {
  pageCanvas: "#FFFFFF",
  sidebar: "#F5F2FC",
  brandSurface: "#F5F2FC",
  mainSurface: "#FFFFFF",
  headerSurface: "#FFFFFF",
  cardSurface: "#F5F2FC",
  coverSurface: "#E9E2F6",
  controlSurface: "#FFFFFF",
  border: "#E0D9F1",
  text: "#3B3553",
  textMuted: "#69637D",
  heading: "#3B3553",
  navText: "#69637D",
  navMuted: "#69637D",
  activeNav: "#3E2A70",
  activeNavSurface: "#E4DCF8",
  hover: "#ECE7F9",
  primary: "#3E2A70",
  primaryHover: "#523A8F",
  buttonText: "#FFFFFF",
  accent: "#5D43CC",
  coverText: "#3B3553",
  progressTrack: "#DDD4F6",
};

/** Gece görünümünün altın ve siyah ilk hali. */
const formerNightColors: Colors = {
  pageCanvas: "#0B0D10",
  sidebar: "#13161B",
  brandSurface: "#1A1F27",
  mainSurface: "#0B0D10",
  headerSurface: "#0B0D10",
  cardSurface: "#1A1F27",
  coverSurface: "#202631",
  controlSurface: "#13161B",
  border: "#2A2F37",
  text: "#FFFFFF",
  textMuted: "#9CA3AF",
  heading: "#F5F1E8",
  navText: "#9CA3AF",
  navMuted: "#626975",
  activeNav: "#C9A15A",
  activeNavSurface: "#211E15",
  hover: "#1F232A",
  primary: "#D4AF37",
  primaryHover: "#E5C75A",
  buttonText: "#0B0D10",
  accent: "#C9A15A",
  coverText: "#F5F1E8",
  progressTrack: "#202631",
};

/** Hazır görünümlerin renkleri; stil dosyasındaki karşılıkları member.module.css'tedir. */
export const lookColors: Record<Look, Colors> = { day: dayColors, night: nightColors };

const formerColors: Record<Look, Colors> = { day: formerDayColors, night: formerNightColors };

const version = 4;
export type Theme = { version: typeof version; look: Look; colors: Colors };
export const createTheme = (look: Look, colors = lookColors[look]): Theme => ({ version, look, colors });
export const defaultTheme = createTheme("day");

export const colorKeys = Object.keys(nightColors) as ColorKey[];
export const colorsStorageKey = (userId: string) => `ilkoku:writer-theme:v2:${userId}`;

const readColors = (stored: Record<string, unknown>, look: Look) =>
  Object.fromEntries(
    colorKeys.map((key) => [key, parseHex(String(stored[key] ?? "")) ?? lookColors[look][key]]),
  ) as Colors;

/** Görünümün ilk renklerinden yazarın değiştirmedikleri şimdikilere döner. */
const renew = (look: Look, colors: Colors) =>
  Object.fromEntries(
    colorKeys.map((key) => [key, colors[key] === formerColors[look][key] ? lookColors[look][key] : colors[key]]),
  ) as Colors;

/**
 * Tarayıcıdaki kayıt: görünümün adı ve renkleri. Eksik ya da bozuk renk görünümün kendi rengine döner.
 * Görünüm adı taşımayan kayıt, tek görünümün koyu olduğu zamandan kalmadır: rengini değiştirmiş
 * yazar kendi renkleriyle orada kalır, hiç değiştirmemiş olan yeni görünüme geçer.
 */
export const themeSchema = z.record(z.string(), z.unknown()).transform((stored): Theme => {
  const { look } = stored;
  if (look === "day" || look === "night") {
    const colors = readColors(Object(stored.colors), look);
    return createTheme(look, stored.version === version ? colors : renew(look, colors));
  }
  const former = createTheme("night", renew("night", readColors(stored, "night")));
  return colorKeys.every((key) => former.colors[key] === nightColors[key]) ? defaultTheme : former;
});

/** Her rengin stil dosyalarındaki karşılığı. */
const properties: Record<ColorKey, string[]> = {
  pageCanvas: ["--night"],
  sidebar: ["--sidebar"],
  brandSurface: ["--brand-surface"],
  mainSurface: ["--main-surface"],
  headerSurface: ["--header-surface"],
  cardSurface: ["--card"],
  coverSurface: ["--cover-surface"],
  controlSurface: ["--surface"],
  border: ["--edge", "--edge-soft", "--edge-strong", "--line", "--line-strong"],
  text: ["--text"],
  textMuted: ["--muted"],
  heading: ["--heading"],
  navText: ["--nav-text"],
  navMuted: ["--nav-muted"],
  activeNav: ["--active-nav"],
  activeNavSurface: ["--active-nav-surface"],
  hover: ["--hover"],
  primary: ["--button", "--gold"],
  primaryHover: ["--button-hover", "--gold-bright"],
  buttonText: ["--on-gold"],
  accent: ["--accent"],
  coverText: ["--cover-text"],
  progressTrack: ["--progress-track"],
};

/** Yalnız değiştirilen renkler yazılır; diğerleri hazır görünümden gelir. */
export const toStyle = ({ look, colors }: Theme): Record<string, string> =>
  Object.fromEntries(
    colorKeys
      .filter((key) => colors[key] !== lookColors[look][key])
      .flatMap((key) => properties[key].map((property) => [property, colors[key]])),
  );

const toHex = (channels: number[]) =>
  `#${channels.map((channel) => Math.round(channel).toString(16).padStart(2, "0")).join("")}`.toUpperCase();

const toChannels = (hex: string) => [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));

export function parseHex(value: string): string | null {
  const digits = value.trim().replace(/^#/, "").toUpperCase();
  if (/^[0-9A-F]{6}$/.test(digits)) return `#${digits}`;
  return /^[0-9A-F]{3}$/.test(digits) ? `#${digits.replace(/./g, "$&$&")}` : null;
}

/** "104, 71, 232", "hsl(252 78% 59%)" gibi yazımlardaki üç sayı. */
function readNumbers(value: string): number[] | null {
  const parts = value
    .replace(/^\s*(rgb|hsl)\(|\)\s*$|deg|%/gi, "")
    .trim()
    .split(/[\s,]+/)
    .map(Number);
  return parts.length === 3 && parts.every(Number.isFinite) ? parts : null;
}

const isWithin = (value: number, max: number) => value >= 0 && value <= max;

export function parseRgb(value: string): string | null {
  const channels = readNumbers(value);
  return channels?.every((channel) => Number.isInteger(channel) && isWithin(channel, 255)) ? toHex(channels) : null;
}

export function parseHsl(value: string): string | null {
  const numbers = readNumbers(value);
  if (!numbers || !isWithin(numbers[1], 100) || !isWithin(numbers[2], 100)) return null;
  const [hue, saturation, lightness] = [((numbers[0] % 360) + 360) % 360, numbers[1] / 100, numbers[2] / 100];
  const spread = saturation * Math.min(lightness, 1 - lightness);
  const channelAt = (offset: number) => {
    const step = (offset + hue / 30) % 12;
    return 255 * (lightness - spread * Math.max(-1, Math.min(step - 3, 9 - step, 1)));
  };
  return toHex([channelAt(0), channelAt(8), channelAt(4)]);
}

export const formatRgb = (hex: string) => toChannels(hex).join(", ");

export function formatHsl(hex: string) {
  const [red, green, blue] = toChannels(hex).map((channel) => channel / 255);
  const [max, min] = [Math.max(red, green, blue), Math.min(red, green, blue)];
  const [lightness, spread] = [(max + min) / 2, max - min];
  const readHue = () => {
    if (spread === 0) return 0;
    if (max === red) return ((green - blue) / spread + 6) % 6;
    return max === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;
  };
  const saturation = spread === 0 ? 0 : spread / (1 - Math.abs(2 * lightness - 1));
  return `${Math.round(readHue() * 60)}, ${Math.round(saturation * 100)}%, ${Math.round(lightness * 100)}%`;
}
