"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { requireActor, requireActorOrSignIn } from "@/server/account/session";
import { db } from "@/server/db";

const change = z.object({ id: z.uuid(), isRead: z.boolean() });

/** Yalnız üyenin kendi bildirimi değişir. */
export async function markNotificationAction(input: z.input<typeof change>) {
  const { id, isRead } = change.parse(input);
  await requireActorOrSignIn();
  const { id: userId } = await requireActor();

  await db().notification.updateMany({
    where: { id, userId },
    data: { readAt: isRead ? new Date() : null },
  });
  refresh();
}

/** Üyenin okunmamış bildirimlerini okundu yapar; tür verilirse yalnız o türdekileri. */
export async function markAllNotificationsAction(relatedType?: string) {
  const type = z.string().max(80).optional().parse(relatedType);
  await requireActorOrSignIn();
  const { id: userId } = await requireActor();

  await db().notification.updateMany({
    where: { userId, readAt: null, relatedEntityType: type },
    data: { readAt: new Date() },
  });
  refresh();
}
