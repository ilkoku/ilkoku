"use server";

import { refresh } from "next/cache";

import { bookIndexPage as page } from "@/content/admin/book-index";
import { findList } from "@/lib/book-index/lists";
import type { FormState } from "@/server/account/actions";
import { AccountError } from "@/server/account/error";
import { collectDueLists, collectList } from "@/server/book-index/collect";
import { matchWaitingBooks } from "@/server/book-index/match";
import { SourceError } from "@/server/book-index/readers/page";
import { submit, text } from "@/server/form";

import { getActingAdmin } from "./access";
import { explainProblem } from "./book-index";

export const collectListAction = async (_: FormState, form: FormData): Promise<FormState> =>
  submit("", async () => {
    await getActingAdmin();
    const list = findList(text(form, "list"));
    if (!list) throw new AccountError(page.collectOne.unknown);

    refresh();
    try {
      const { status, books } = await collectList(list);
      return { message: page.collectOne.done(books, status === "success") };
    } catch (error) {
      if (error instanceof SourceError) throw new AccountError(explainProblem(error.problem));
      throw error;
    }
  });

export const collectDueAction = async (): Promise<FormState> =>
  submit("", async () => {
    await getActingAdmin();
    const counts = await collectDueLists();
    if (!counts) throw new AccountError(page.collectDue.busy);

    refresh();
    const read = counts.changed + counts.unchanged;
    return {
      message: counts.due > 0 ? page.collectDue.done(read, counts.failed, counts.postponed) : page.collectDue.nothing,
    };
  });

export const matchWaitingAction = async (): Promise<FormState> =>
  submit("", async () => {
    await getActingAdmin();
    const { matched, waiting } = await matchWaitingBooks();
    refresh();
    return { message: page.waiting.done(matched, waiting) };
  });
