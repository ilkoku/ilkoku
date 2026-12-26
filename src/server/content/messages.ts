import "server-only";

import { z } from "zod";

import { messageMessages, messagesPage } from "@/content/cms/pages";
import { AccountError } from "@/server/account/error";
import { paginate } from "@/server/admin/paging";
import { db } from "@/server/db";

export type MessageState = keyof typeof messagesPage.states;

/** Kayıt biçimi canlı sitedekiyle aynıdır; arşivdeki mesajın kaydı da arşiv durumundadır. */
const messageSchema = z
  .object({
    name: z.string().default(""),
    email: z.string().default(""),
    subject: z.string().default(""),
    message: z.string().default(""),
    state: z.enum(["new", "reviewing", "resolved", "archived"]).catch("new"),
    managedAt: z.string().optional(),
  })
  .loose();

const namespace = "form_submission";

const stateFilter = (state: MessageState | undefined) => {
  if (state === "archived") return { namespace, status: "archived" } as const;
  const isOpen = { namespace, status: "published" } as const;
  return state
    ? { ...isOpen, valueJson: { contains: `"state":"${state}"` } }
    : { ...isOpen, NOT: { valueJson: { contains: `"state":"resolved"` } } };
};

export async function getContactMessages(page: number, state?: MessageState) {
  const where = stateFilter(state);
  const list = await paginate(
    page,
    20,
    () => db().siteContent.count({ where }),
    (slice) =>
      db().siteContent.findMany({
        where,
        orderBy: { createdAt: "desc" },
        select: { id: true, valueJson: true, status: true, createdAt: true, updatedBy: { select: { fullName: true } } },
        ...slice,
      }),
  );
  return {
    ...list,
    rows: list.rows.map(({ valueJson, status, updatedBy, ...row }) => {
      const message = messageSchema.parse(JSON.parse(valueJson));
      return {
        ...row,
        ...message,
        id: row.id,
        state: status === "archived" ? ("archived" as const) : message.state,
        managedBy: updatedBy?.fullName ?? null,
      };
    }),
  };
}

export const countNewMessages = () => db().siteContent.count({ where: stateFilter("new") });

export async function moveMessage(id: string, state: MessageState, userId: string) {
  const row = await db().siteContent.findFirst({ where: { id, namespace }, select: { valueJson: true } });
  if (!row) throw new AccountError(messageMessages.missing);
  const message = messageSchema.parse(JSON.parse(row.valueJson));
  await db().siteContent.update({
    where: { id },
    data: {
      status: state === "archived" ? "archived" : "published",
      updatedById: userId,
      valueJson: JSON.stringify({ ...message, state, managedAt: new Date().toISOString() }),
    },
  });
}
