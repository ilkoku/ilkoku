import QRCode from "qrcode";

import logo from "@/assets/brand/ilkoku-logo-mobile.png";
import { brand } from "@/lib/brand";

export type SharedWork = { title: string; author: string; genre: string; coverUrl?: string; url: string };

const width = 1080;
const height = 1920;
/** Sitenin renkleri: beyaz zemin, koyu yazı, mor vurgu. */
const colors = { page: "#ffffff", ink: "#3b3553", muted: "#69637d", purple: "#3e2a70", line: "#e8e8ec" };
const cover = { x: 215, y: 260, width: 650, height: 975 };

async function loadImage(source: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}

/** Yazarın kapağı, çerçevesini dolduracak kadar büyütülüp ortalanır. */
function drawCover(context: CanvasRenderingContext2D, image: HTMLImageElement) {
  const scale = Math.max(cover.width / image.width, cover.height / image.height);
  const [drawnWidth, drawnHeight] = [image.width * scale, image.height * scale];
  const x = cover.x + (cover.width - drawnWidth) / 2;
  const y = cover.y + (cover.height - drawnHeight) / 2;
  context.drawImage(image, x, y, drawnWidth, drawnHeight);
}

/** Metni verilen genişliğe göre satırlara böler; sığmayan kısım "…" ile biter. */
function wrap(context: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const lines: string[] = [];
  let line = "";

  for (const word of text.trim().split(/\s+/)) {
    const longer = line ? `${line} ${word}` : word;
    if (line && context.measureText(longer).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = longer;
    }
  }
  lines.push(line);

  if (lines.length <= maxLines) return lines;
  return [...lines.slice(0, maxLines - 1), `${lines[maxLines - 1].replace(/[.,;:!?]$/, "")}…`];
}

const titleSize = (title: string) => (title.length > 38 ? 62 : title.length > 22 ? 74 : 88);

/** Instagram hikâyesi için 1080×1920 görsel: kapak, başlık, yazar ve eserin karekodu. */
export async function createStoryImage(work: SharedWork): Promise<File> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Tarayıcı görsel oluşturmayı desteklemiyor.");

  const text = (value: string, x: number, y: number, font: string, color: string) => {
    context.font = `${font}, sans-serif`;
    context.fillStyle = color;
    context.fillText(value, x, y);
  };

  context.fillStyle = colors.page;
  context.fillRect(0, 0, width, height);

  // Marka
  context.drawImage(await loadImage(logo.src), 90, 92, 76, 76);
  text(brand.name, 188, 146, "700 48px Arial", colors.ink);

  // Kapak: yazarın yüklediği görsel; yoksa ya da açılamazsa başlıktan yapılır.
  const picture = work.coverUrl ? await loadImage(work.coverUrl).catch(() => null) : null;
  context.save();
  context.beginPath();
  context.roundRect(cover.x, cover.y, cover.width, cover.height, 28);
  context.shadowColor = "rgba(59, 53, 83, 0.28)";
  context.shadowBlur = 60;
  context.shadowOffsetY = 24;
  const surface = context.createLinearGradient(cover.x, cover.y, cover.x + cover.width, cover.y + cover.height);
  surface.addColorStop(0, "#e9e3fa");
  surface.addColorStop(1, "#cfc2f3");
  context.fillStyle = surface;
  context.fill();
  context.shadowColor = "transparent";
  context.clip();
  if (picture) {
    drawCover(context, picture);
  } else {
    const size = titleSize(work.title);
    const textX = cover.x + 60;
    text("İlkOku özgün eser", textX, cover.y + 100, "600 28px Arial", "#41318c");
    context.font = `700 ${size}px Arial, sans-serif`;
    wrap(context, work.title, cover.width - 120, 5).forEach((line, index) =>
      text(line, textX, cover.y + 330 + index * (size + 14), `700 ${size}px Arial`, "#41318c"),
    );
    text(work.genre, textX, cover.y + cover.height - 70, "500 30px Arial", "#41318c");
  }
  context.restore();

  // Başlık, yazar ve karekod
  context.font = "700 54px Arial, sans-serif";
  const title = wrap(context, work.title, 600, 3);
  title.forEach((line, index) => text(line, 90, 1400 + index * 64, "700 54px Arial", colors.ink));
  const below = 1400 + title.length * 64;
  text(work.author, 90, below, "500 34px Arial", colors.muted);
  text(`${brand.name}’da okumaya başla`, 90, below + 70, "600 34px Arial", colors.purple);

  const code = await QRCode.toDataURL(work.url, { margin: 1, width: 250, color: { dark: colors.purple } });
  context.beginPath();
  context.roundRect(736, 1345, 264, 264, 24);
  context.strokeStyle = colors.line;
  context.lineWidth = 3;
  context.stroke();
  context.drawImage(await loadImage(code), 743, 1352, 250, 250);
  text("Tara ve oku", 790, 1655, "600 28px Arial", colors.purple);
  text("ilkoku.com", 90, 1810, "500 26px Arial", colors.muted);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Görsel oluşturulamadı.");
  return new File([blob], "ilkoku-hikaye.png", { type: "image/png" });
}
