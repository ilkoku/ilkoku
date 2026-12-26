"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";

import { layoutSchema } from "@/lib/reading/layout";
import { sectionKinds, type SectionKind } from "@/lib/writer/sections";
import type { Classification } from "@/lib/writer/types";
import { attempt, check } from "@/server/form";

import { getActingWriter } from "./access";
import {
  addChapter,
  addSection,
  emptyTrash,
  getItem,
  getItems,
  openBook,
  prepareContents,
  reorderItems,
  restoreItem,
  saveItem,
  trashItem,
  type ItemDraft,
} from "./book";
import { classificationSchema, itemTextSchema } from "./input";
import { announcePublication } from "./publication-notices";
import { publishBook, type MeasuredItem } from "./publish";
import { updateWork } from "./works";

/*
 * Yazı ekranının sunucu işlemleri. Hepsi `Outcome` döndürür: ekran açık kalır, yazılan kaybolmaz,
 * hata yazarın önüne gelir.
 */
const id = z.uuid();

async function run<Value>(change: (writerId: string) => Promise<Value>) {
  return attempt(async () => change((await getActingWriter()).id));
}

export const openItemAction = async (workId: string, itemId: string) =>
  run((writer) => getItem(writer, id.parse(workId), id.parse(itemId)));

/** Başka yerde değişen kitabın kayıtlı hali: açık parça ve kitabın yapısı. */
export const reopenItemAction = async (workId: string, itemId: string) =>
  run(async (writer) => {
    const { outline } = await openBook(writer, id.parse(workId));
    return { outline, item: await getItem(writer, workId, id.parse(itemId)) };
  });

export const saveItemAction = async (workId: string, itemId: string, draft: ItemDraft) =>
  run((writer) => saveItem(writer, id.parse(workId), id.parse(itemId), check(itemTextSchema, draft)));

export const saveClassificationAction = async (workId: string, classification: Classification) =>
  run((writer) => updateWork(writer, id.parse(workId), check(classificationSchema, classification)));

export const addChapterAction = async (workId: string) => run((writer) => addChapter(writer, id.parse(workId)));

export const addSectionAction = async (workId: string, kind: SectionKind) =>
  run((writer) => addSection(writer, id.parse(workId), z.enum(sectionKinds).parse(kind)));

export const reorderItemsAction = async (workId: string, ids: string[]) =>
  run((writer) => reorderItems(writer, id.parse(workId), z.array(id).max(2000).parse(ids)));

export const trashItemAction = async (workId: string, itemId: string) =>
  run((writer) => trashItem(writer, id.parse(workId), id.parse(itemId)));

export const restoreItemAction = async (workId: string, trashId: string) =>
  run((writer) => restoreItem(writer, id.parse(workId), id.parse(trashId)));

export const emptyTrashAction = async (workId: string) => run((writer) => emptyTrash(writer, id.parse(workId)));

/** Önizlemenin ölçeceği kitap: içindekiler tazelenir, bütün metinler kayıtlı halleriyle gelir. */
export const prepareBookAction = async (workId: string) =>
  run(async (writer) => {
    const { outline } = await prepareContents(writer, id.parse(workId));
    return { outline, items: await getItems(writer, workId) };
  });

const measuredSchema = z.array(z.object({ id, updatedAt: z.iso.datetime(), layout: layoutSchema })).min(1).max(2000);

export const publishBookAction = async (workId: string, measured: MeasuredItem[]) =>
  run(async (writer) => {
    const publication = await publishBook(writer, id.parse(workId), measuredSchema.parse(measured));
    revalidatePath("/", "layout");
    after(() =>
      announcePublication(publication).catch((error: unknown) => console.error("Yayın duyurusu gönderilemedi:", error)),
    );
  });
