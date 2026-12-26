import "server-only";

import { cache } from "react";

import type { QueueKey } from "@/content/admin/dashboard";
import { getMembershipAgreement } from "@/server/account/register";
import { getAuthorAgreement } from "@/server/commerce/agreement";
import { waitsSeller } from "@/server/commerce/seller";
import { countNewMessages } from "@/server/content/messages";
import { draftNamespace } from "@/server/content/texts";
import { db } from "@/server/db";

import { getTrackedLists } from "./book-index";
import { getOperations } from "./email-operations";
import { countWaitingContracts } from "./publishing-contracts";
import { awaitingDecision } from "./role-requests";

/** Yöneticinin bir şey yapmasını bekleyen işlerin sayısı. */
export const getQueue = cache(async (): Promise<Record<QueueKey, number>> => {
  const [requests, comments, sales, refunds, payouts, operations, lists, messages, drafts, agreement, contracts, templates, authorAgreement] = await Promise.all([
    db().roleRequest.count({ where: awaitingDecision }),
    db().comment.count({ where: { deletedAt: null, status: "reported" } }),
    db().work.count({ where: waitsSeller(new Date()) }),
    db().refund.count({ where: { status: "requested" } }),
    db().payout.count({ where: { status: "pending" } }),
    getOperations(),
    getTrackedLists(),
    countNewMessages(),
    db().siteContent.count({ where: { namespace: draftNamespace } }),
    getMembershipAgreement(db()),
    countWaitingContracts(),
    db().contractTemplate.count({ where: { lifecycleStatus: { in: ["review", "approved"] } } }),
    getAuthorAgreement(),
  ]);
  return {
    requests,
    comments,
    sellers: sales,
    contracts,
    refunds,
    payouts,
    emails: operations.unresolved,
    bookLists: lists.filter(({ last }) => last?.status === "failed").length,
    messages,
    drafts,
    registration: agreement ? 0 : 1,
    templates,
    authorTerms: authorAgreement ? 0 : 1,
  };
});
