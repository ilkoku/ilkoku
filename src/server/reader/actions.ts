"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { safeReturnPath } from "@/lib/return-path";
import { requireActorOrSignIn } from "@/server/account/session";
import { db } from "@/server/db";
import { restartReading } from "@/server/reading/progress";

import { getActingReader } from "./acting";
import { visibleWork } from "./visible";

export async function toggleFavoriteAction(form: FormData) {
  await requireActorOrSignIn();
  const reader = await getActingReader();
  const work = await db().work.findFirst({
    where: { AND: [visibleWork(reader.canReadAdult), { id: z.uuid().parse(form.get("work")) }] },
    select: { id: true },
  });

  if (work) {
    const favorite = { userId: reader.id, workId: work.id };
    const { count } = await db().favorite.deleteMany({ where: favorite });
    if (count === 0) await db().favorite.create({ data: favorite });
  }
  refresh();
}

export async function toggleFavoriteAuthorAction(form: FormData) {
  await requireActorOrSignIn();
  const reader = await getActingReader();
  const author = await db().user.findFirst({
    where: { publicId: String(form.get("author")), works: { some: visibleWork(false) }, NOT: { id: reader.id } },
    select: { id: true },
  });

  if (author) {
    const favorite = { userId: reader.id, authorId: author.id };
    const { count } = await db().readerAuthorFavorite.deleteMany({ where: favorite });
    if (count === 0) await db().readerAuthorFavorite.create({ data: favorite });
  }
  refresh();
}

export async function restartReadingAction(form: FormData) {
  await requireActorOrSignIn();
  const path = await restartReading(await getActingReader(), z.uuid().parse(form.get("work")));
  const returnPath = safeReturnPath(String(form.get("from")), "/tamamlanan-eserler");
  redirect(path ? `${path}&from=${encodeURIComponent(returnPath)}` : returnPath);
}
