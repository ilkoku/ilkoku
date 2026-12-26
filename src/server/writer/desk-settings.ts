import "server-only";

import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { z } from "zod";

import { writingDesk } from "@/content/writer";
import { largestBackground, type Background } from "@/lib/writer/atmosphere/background";
import { deskSettingsSchema, type DeskSettings } from "@/lib/writer/desk-settings";
import { AccountError } from "@/server/account/error";
import { db, type Transaction } from "@/server/db";

/*
 * Yazarın yazı ekranı ayarları ve kendi arka planı. Yazar başına birer kayıttır; görselin kendisi,
 * yazı ekranı her açıldığında okunmasın diye tanımından ayrı durur. Herkese açık medya kitaplığına girmez.
 */
export const deskNamespaces = {
  settings: "writer_desk",
  background: "writer_background",
  image: "writer_background_image",
};

const longestSide = 2400;

const backgroundSchema = z.object({
  version: z.uuid(),
  focus: z.object({ x: z.number().min(0).max(100), y: z.number().min(0).max(100) }),
  isSmall: z.boolean(),
});

const keyOf = (namespace: string, contentKey: string) => ({ namespace_contentKey: { namespace, contentKey } });

function parse<Value>(schema: z.ZodType<Value>, text: string | undefined): Value | null {
  try {
    return schema.parse(JSON.parse(text ?? "null"));
  } catch {
    return null;
  }
}

async function store(transaction: Transaction, namespace: string, writerId: string, valueJson: string, valueType = "json") {
  const data = { valueJson, valueType, status: "published", publishedAt: new Date(), updatedById: writerId } as const;
  await transaction.siteContent.upsert({
    where: keyOf(namespace, writerId),
    create: { namespace, contentKey: writerId, ...data },
    update: data,
  });
}

/** Kaydı olmayan yazarda ikisi de `null`. */
export async function getDesk(writerId: string): Promise<{ settings: DeskSettings | null; background: Background | null }> {
  const rows = await db().siteContent.findMany({
    where: { contentKey: writerId, namespace: { in: [deskNamespaces.settings, deskNamespaces.background] } },
    select: { namespace: true, valueJson: true },
  });
  const textOf = (namespace: string) => rows.find((row) => row.namespace === namespace)?.valueJson;
  const background = parse(backgroundSchema, textOf(deskNamespaces.background));
  return {
    settings: parse(deskSettingsSchema, textOf(deskNamespaces.settings)),
    background: background && {
      url: `/api/writer/background?v=${background.version}`,
      focus: background.focus,
      isSmall: background.isSmall,
    },
  };
}

export const saveDeskSettings = (writerId: string, settings: DeskSettings) =>
  db().$transaction((transaction) => store(transaction, deskNamespaces.settings, writerId, JSON.stringify(settings)));

/** Tarayıcı görseli küçültüp gönderir; yine de okunup yeniden yazılır, içindeki konum bilgisi atılır. */
async function convert(file: File) {
  const { unreadable, tooLarge } = writingDesk.atmosphere;
  if (file.size === 0) throw new AccountError(unreadable);
  if (file.size > largestBackground) throw new AccountError(tooLarge);
  return sharp(Buffer.from(await file.arrayBuffer()))
    .autoOrient()
    .resize({ width: longestSide, height: longestSide, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer()
    .catch(() => {
      throw new AccountError(unreadable);
    });
}

export async function saveBackground(writerId: string, file: File, place: Pick<Background, "focus" | "isSmall">) {
  const image = await convert(file);
  const description = backgroundSchema.parse({ ...place, version: randomUUID() });
  await db().$transaction(
    async (transaction) => {
      await store(transaction, deskNamespaces.image, writerId, image.toString("base64"), "base64");
      await store(transaction, deskNamespaces.background, writerId, JSON.stringify(description));
    },
    { timeout: 20_000 },
  );
}

export async function readBackgroundImage(writerId: string): Promise<Buffer | null> {
  const row = await db().siteContent.findUnique({
    where: keyOf(deskNamespaces.image, writerId),
    select: { valueJson: true },
  });
  return row && Buffer.from(row.valueJson, "base64");
}

export const removeBackground = (writerId: string) =>
  db().siteContent.deleteMany({
    where: { contentKey: writerId, namespace: { in: [deskNamespaces.background, deskNamespaces.image] } },
  });

/** Hesap kapanınca yazarın kişisel ekranı da silinir. */
export const removeDesk = (transaction: Transaction, userId: string) =>
  transaction.siteContent.deleteMany({
    where: { contentKey: userId, namespace: { in: Object.values(deskNamespaces) } },
  });
