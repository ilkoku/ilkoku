/*
 * Yazarın kendi arka planı. Fotoğraf hangi ölçüde ve yönde gelirse gelsin tarayıcıda küçültülür;
 * ekrana sığmayan yönde en dolu yeri görünür kalır.
 */
const longestSide = 2400;
const smallSide = 1000;

/** Sunucunun kabul ettiği en büyük dosya; tarayıcının küçülttüğü görsel bunun çok altındadır. */
export const largestBackground = 6 * 1024 * 1024;

export type Background = {
  url: string;
  /** Görselin görünür kalacak yeri, yüzde. */
  focus: { x: number; y: number };
  /** Küçük görsel büyütülünce karelenmesin diye yumuşatılır. */
  isSmall: boolean;
};

export type PreparedBackground = Pick<Background, "focus" | "isSmall"> & { image: Blob };

/** Ayrıntının ağırlık merkezi: komşu noktalar ne kadar farklıysa orası o kadar doludur. */
function findFocus(image: ImageBitmap) {
  const size = 48;
  const surface = new OffscreenCanvas(size, size).getContext("2d", { willReadFrequently: true });
  if (!surface) return { x: 50, y: 50 };
  surface.drawImage(image, 0, 0, size, size);
  const { data } = surface.getImageData(0, 0, size, size);
  const lightAt = (x: number, y: number) => {
    const place = (y * size + x) * 4;
    return data[place] * 0.3 + data[place + 1] * 0.59 + data[place + 2] * 0.11;
  };
  let [total, across, down] = [0, 0, 0];
  for (let y = 0; y < size - 1; y += 1) {
    for (let x = 0; x < size - 1; x += 1) {
      const light = lightAt(x, y);
      const detail = Math.abs(light - lightAt(x + 1, y)) + Math.abs(light - lightAt(x, y + 1));
      total += detail;
      across += detail * x;
      down += detail * y;
    }
  }
  if (total === 0) return { x: 50, y: 50 };
  return { x: Math.round((across / total / size) * 100), y: Math.round((down / total / size) * 100) };
}

/** Okunamayan dosyada `null`. */
export async function prepareBackground(file: File): Promise<PreparedBackground | null> {
  // Telefon fotoğrafı yan kaydedilip döndürme bilgisiyle gelir; tarayıcı burada düzeltir.
  const image = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
  if (!image) return null;
  try {
    const scale = Math.min(1, longestSide / Math.max(image.width, image.height));
    const canvas = new OffscreenCanvas(Math.max(1, Math.round(image.width * scale)), Math.max(1, Math.round(image.height * scale)));
    const surface = canvas.getContext("2d");
    if (!surface) return null;
    surface.fillStyle = "#fff";
    surface.fillRect(0, 0, canvas.width, canvas.height);
    surface.imageSmoothingQuality = "high";
    surface.drawImage(image, 0, 0, canvas.width, canvas.height);
    return {
      image: await canvas.convertToBlob({ type: "image/jpeg", quality: 0.84 }),
      focus: findFocus(image),
      isSmall: Math.max(image.width, image.height) < smallSide,
    };
  } finally {
    image.close();
  }
}
