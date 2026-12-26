import "server-only";

import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";

import { mediaMessages as messages } from "@/content/cms/pages";
import { AccountError } from "@/server/account/error";
import { paginate } from "@/server/admin/paging";
import { db } from "@/server/db";
import { containing } from "@/server/search";
import { deskNamespaces } from "@/server/writer/desk-settings";

import { findText, textEntries } from "./text-list";

export const maxImageBytes = 3 * 1024 * 1024;
const maxWidth = 2400;
const formats = new Set(["jpeg", "png", "webp", "heif"]);

const assetSchema = z.object({ title: z.string().default(""), altText: z.string().default("") }).loose();
const assetKey = (id: string) => ({ namespace_contentKey: { namespace: "media", contentKey: `asset_${id}` } });

const listed = { namespace: "media", contentKey: { startsWith: "asset_" }, status: "published" } as const;

/** JSON içinde Türkçe harf kaçışsız durur; arama doğrudan kayıtta yapılır. */
const whereOf = (search?: string) =>
  search ? { ...listed, OR: containing(search).map((valueJson) => ({ valueJson })) } : listed;

function readAsset({ contentKey, valueJson }: { contentKey: string; valueJson: string }) {
  const { title, altText } = assetSchema.parse(JSON.parse(valueJson));
  return { id: contentKey.slice("asset_".length), title, alt: altText };
}

/** Düzenleyicide seçilebilen görseller, yeniden eskiye. */
export async function getLibraryImages() {
  const rows = await db().siteContent.findMany({
    where: listed,
    orderBy: { createdAt: "desc" },
    take: 300,
    select: { contentKey: true, valueJson: true },
  });
  return rows.map(readAsset);
}

export async function getLibraryPage(page: number, search?: string) {
  const where = whereOf(search);
  const list = await paginate(
    page,
    24,
    () => db().siteContent.count({ where }),
    (slice) =>
      db().siteContent.findMany({
        where,
        orderBy: { createdAt: "desc" },
        select: { contentKey: true, valueJson: true },
        ...slice,
      }),
  );
  const images = list.rows.map(readAsset);
  const used = await findUsed(images.map(({ id }) => id));
  return { ...list, rows: images.map((image) => ({ ...image, isUsed: used.has(image.id) })) };
}

/** Kapaklarda, sayfalarda, taslaklarda ya da koddaki özgün metinlerde geçen görseller. */
async function findUsed(ids: string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const [works, pages, revisions, drafts, texts] = await Promise.all([
    db().work.findMany({ where: { coverUrl: { in: ids.map((id) => `/api/media/${id}`) } }, select: { coverUrl: true } }),
    db().contentPage.findMany({ select: { bodyJson: true } }),
    db().contentRevision.findMany({ select: { snapshotJson: true } }),
    db().siteContent.findMany({
      where: { namespace: { notIn: ["media", "media_blob", ...Object.values(deskNamespaces)] } },
      select: { valueJson: true },
    }),
    Promise.all(textEntries.map(({ id }) => findText(id))),
  ]);
  const everything = [
    ...works.map(({ coverUrl }) => coverUrl),
    ...pages.map(({ bodyJson }) => bodyJson),
    ...revisions.map(({ snapshotJson }) => snapshotJson),
    ...drafts.map(({ valueJson }) => valueJson),
    ...texts.map((text) => JSON.stringify(text?.original)),
  ].join("\n");
  return new Set(ids.filter((id) => everything.includes(id)));
}

/** Dosyanın adına ve bildirdiği türe güvenilmez; görsel okunup WebP olarak yeniden yazılır. */
async function convert(file: File) {
  if (file.size === 0) throw new AccountError(messages.file);
  if (file.size > maxImageBytes) throw new AccountError(messages.size);
  const image = sharp(Buffer.from(await file.arrayBuffer()));
  try {
    if (!formats.has((await image.metadata()).format)) throw new Error("desteklenmeyen tür");
    return await image.autoOrient().resize({ width: maxWidth, withoutEnlargement: true }).webp({ quality: 84 }).toBuffer();
  } catch {
    throw new AccountError(messages.type);
  }
}

type ImageInput = { file: File; title: string; altText: string; userId: string };

export async function addImage({ file, title, altText, userId }: ImageInput) {
  const bytes = await convert(file);
  const id = randomUUID();
  const description = { id, filename: `${id}.webp`, mimeType: "image/webp", sizeBytes: bytes.length };
  const shared = { status: "published", publishedAt: new Date(), updatedById: userId } as const;
  await db().siteContent.createMany({
    data: [
      {
        ...shared,
        namespace: "media",
        contentKey: `asset_${id}`,
        valueJson: JSON.stringify({
          ...description,
          title,
          altText,
          url: `/api/media/${id}`,
          kind: "image",
          storage: "database",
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
}

export async function describeImage(id: string, title: string, altText: string, userId: string) {
  const row = await db().siteContent.findUnique({ where: assetKey(id), select: { valueJson: true } });
  if (!row) throw new AccountError(messages.missing);
  const asset = assetSchema.parse(JSON.parse(row.valueJson));
  await db().siteContent.update({
    where: assetKey(id),
    data: { valueJson: JSON.stringify({ ...asset, title, altText }), updatedById: userId },
  });
}

export async function removeImage(id: string) {
  if ((await findUsed([id])).has(id)) throw new AccountError(messages.used);
  await db().siteContent.deleteMany({
    where: {
      OR: [
        { namespace: "media", contentKey: `asset_${id}` },
        { namespace: "media_blob", contentKey: `blob_${id}` },
      ],
    },
  });
}
