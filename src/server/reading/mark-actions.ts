"use server";

import { z } from "zod";

import { readingPage } from "@/content/reader";
import { newMarkSchema, noteLimit, type Mark, type NewMark } from "@/lib/reading/marks";
import type { Outcome } from "@/lib/writer/types";
import { refuseInView } from "@/server/account/role-view";
import { requireActor } from "@/server/account/session";
import { attempt, check, idField } from "@/server/form";

import { addMark, clearMarks, editNote, removeMark } from "./marks";

const noteField = z.string().trim().min(1, readingPage.marks.invalidNote).max(noteLimit, readingPage.marks.invalidNote);

/** Kitabı okuyabilen her üye kendi işaretlerini koyar; rol aranmaz. */
async function getActingMember() {
  const user = await requireActor();
  await refuseInView(user);
  return user;
}

export async function addMarkAction(slug: string, marksId: string, mark: NewMark): Promise<Outcome<Mark>> {
  return attempt(async () =>
    addMark(await getActingMember(), check(z.string().max(255), slug), check(idField, marksId), check(newMarkSchema, mark)),
  );
}

export async function editNoteAction(id: string, note: string): Promise<Outcome<void>> {
  return attempt(async () => editNote((await getActingMember()).id, check(idField, id), check(noteField, note)));
}

export async function removeMarkAction(id: string): Promise<Outcome<void>> {
  return attempt(async () => void (await removeMark((await getActingMember()).id, check(idField, id))));
}

export async function clearMarksAction(marksId: string): Promise<Outcome<void>> {
  return attempt(async () => void (await clearMarks((await getActingMember()).id, check(idField, marksId))));
}
