"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";

import { publisherRequestsPage } from "@/content/editor";
import type { PublisherReport } from "@/lib/editor/types";
import { attempt, check, idField } from "@/server/form";
import { sendLetter } from "@/server/mail/letter";
import { reportReadyLetter } from "@/server/mail/publisher-letters";

import { getActingEditor } from "./access";
import { publisherDraftSchema, publisherReportSchema } from "./input";
import { claimRequest, getReportNews, releaseRequest, saveRequestReport } from "./publisher-requests";

export async function claimRequestAction(id: string) {
  const requestId = idField.parse(id);
  const result = await attempt(async () => claimRequest((await getActingEditor()).id, requestId));
  if (result.ok) redirect(`${publisherRequestsPage.path}/${requestId}`);
  // Liste yenilenmez: yenilenseydi kart, reddin nedeniyle birlikte kaybolurdu.
  return result;
}

export async function releaseRequestAction(id: string) {
  return attempt(async () => releaseRequest((await getActingEditor()).id, idField.parse(id)));
}

export async function saveRequestReportAction(requestId: string, report: PublisherReport, isCompleted: boolean) {
  const schema = isCompleted ? publisherReportSchema : publisherDraftSchema;
  const result = await attempt(async () =>
    saveRequestReport((await getActingEditor()).id, idField.parse(requestId), check(schema, report), isCompleted),
  );
  if (result.ok && isCompleted) {
    after(async () => {
      const news = await getReportNews(requestId);
      if (news) await sendLetter(news.recipient, reportReadyLetter(news.work));
    });
  }
  refresh();
  return result;
}
