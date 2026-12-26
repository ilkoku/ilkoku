import "server-only";

import { randomUUID } from "node:crypto";
import sharp from "sharp";

import { writerMessages } from "@/content/writer";
import { largestCover } from "@/lib/writer/cover";
import { AccountError } from "@/server/account/error";
import { db, type Transaction } from "@/server/db";

import { lockWork } from "./works";

const smallest = { width: 800, height: 1200 };
const ratio = 2 / 3;
const ratioTolerance = 0.015;

const types: Record<string, { mimeType: string; extension: string }> = {
  jpeg: { mimeType: "image/jpeg", extension: "jpg" },
  png: { mimeType: "image/png", extension: "png" },
  webp: { mimeType: "image/webp", extension: "webp" },
};

/** Dosyanın adına ve bildirdiği türe güvenilmez; görselin kendisi okunur. */
async function inspect(file: File) {
  const { cover } = writerMessages;
  if (file.size === 0) throw new AccountError(cover.missing);
  if (file.size > largestCover) throw new AccountError(cover.size);

  const bytes = Buffer.from(await file.arrayBuffer());
  const image = await sharp(bytes)
    .metadata()
    .catch(() => null);
  if (!image) throw new AccountError(cover.type);
  const type = types[image.format];
  if (!type) throw new AccountError(cover.type);

  // Telefon fotoğrafı yan kaydedilip döndürme bilgisiyle gelebilir; tarayıcının göstereceği ölçü esastır.
  const { width, height } = image.autoOrient;
  if (width < smallest.width || height < smallest.height) throw new AccountError(cover.small);
  if (Math.abs(width / height - ratio) > ratioTolerance) throw new AccountError(cover.ratio);
  return { bytes, ...type };
}

const mediaPrefix = "/api/media/";

/** Başka eserde kullanılmayan eski kapağı medya kitaplığından siler; başkasının yüklediğine dokunmaz. */
export async function removeUnusedCover(transaction: Transaction, authorId: string, coverUrl: string | null) {
  if (!coverUrl?.startsWith(mediaPrefix)) return;
  if ((await transaction.work.count({ where: { coverUrl } })) > 0) return;
  const id = coverUrl.slice(mediaPrefix.length);
  await transaction.siteContent.deleteMany({
    where: {
      updatedById: authorId,
      OR: [
        { namespace: "media", contentKey: `asset_${id}` },
        { namespace: "media_blob", contentKey: `blob_${id}` },
      ],
    },
  });
}

export async function replaceCover(authorId: string, workId: string, file: File) {
  const { bytes, mimeType, extension } = await inspect(file);
  const id = randomUUID();
  const coverUrl = mediaPrefix + id;

  await db().$transaction(
    async (transaction) => {
      const work = await lockWork(transaction, authorId, workId);
      const filename = `kapak-${work.slug}.${extension}`.slice(-180);
      const shared = { status: "published", publishedAt: new Date(), updatedById: authorId } as const;
      const description = { id, filename, mimeType, sizeBytes: bytes.length };
      await transaction.siteContent.createMany({
        data: [
          {
            ...shared,
            namespace: "media",
            contentKey: `asset_${id}`,
            valueJson: JSON.stringify({
              ...description,
              title: `${work.title} · kapak`,
              url: coverUrl,
              altText: `${work.title} kapak görseli`,
              kind: "image",
              usage: "Eser kapağı",
              storage: "database",
              collection: "work_cover",
              workId,
            }),
          },
          {
            ...shared,
            namespace: "media_blob",
            contentKey: `blob_${id}`,
            valueType: "base64",
            valueJson: JSON.stringify({ ...description, base64: bytes.toString("base64") }),
          },
        ],
      });
      await transaction.work.update({ where: { id: workId }, data: { coverUrl } });
      await removeUnusedCover(transaction, authorId, work.coverUrl);
    },
    { timeout: 30_000 },
  );
}

export const removeCover = (authorId: string, workId: string) =>
  db().$transaction(async (transaction) => {
    const { coverUrl } = await lockWork(transaction, authorId, workId);
    await transaction.work.update({ where: { id: workId }, data: { coverUrl: null } });
    await removeUnusedCover(transaction, authorId, coverUrl);
  });
