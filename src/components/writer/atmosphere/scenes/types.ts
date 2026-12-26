import type { StaticImageData } from "next/image";

export type Surface = CanvasRenderingContext2D;

/** Resmin bir yerinde yanan ışık. Yer sol üstten orandır, yarıçap yüksekliğe göredir. */
export type Glow = { x: number; y: number; radius: number; color: readonly [number, number, number] };

/** Her karede yeniden çizilen katman; `seconds` son kareden bu yana geçen süredir. */
export type Layer = { canvas: HTMLCanvasElement; step: (seconds: number) => void };

/**
 * Kâğıdın arkasındaki sahne. Durağan resim bir kez çizilir, hareketli katman ve ışık her karede
 * ekran kartında onunla birleştirilir.
 */
export type Scene = {
  /** Yazara verilen karşılık: bu ışıklar ağır ağır yanar. */
  answer: readonly Glow[];
  /** Çizimin en geniş hali, piksel. Yumuşak sahneler küçük çizilip büyütülür. */
  maxWidth: number;
  /** Sahnenin fotoğrafı ve dar ekranda görünür kalacak yeri, yüzde. */
  photo?: { source: StaticImageData; focus: number };
  paint?: (surface: Surface, width: number, height: number) => void;
  createLayer?: (width: number, height: number) => Layer;
  /** `vec3 shade(vec2 at)` işlevi; `at` sol alttan başlar, 0-1 arasıdır. */
  light: string;
};

/** Aynı tohumdan hep aynı sayılar: sahne her açılışta aynı yerdir. */
export function seeded(seed: number) {
  let state = seed;
  return (low = 0, high = 1) => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return low + (((value ^ (value >>> 14)) >>> 0) / 4294967296) * (high - low);
  };
}

export function createSurface(width: number, height: number): Surface {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const surface = canvas.getContext("2d");
  if (!surface) throw new Error("2D çizim alanı açılamadı.");
  return surface;
}
