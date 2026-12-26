"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { filesPage } from "@/content/publisher";
import { uploadPermissions, type UploadCategory } from "@/lib/publisher/files";
import type { FormState } from "@/server/account/actions";
import { attempt, check, idField, submit, text } from "@/server/form";

import { getActingMember } from "./access";
import { inspectFile } from "./file-store";
import { addFile, removeFile } from "./files";

const { upload } = filesPage;

const submissionField = z.uuid(upload.errors.submission);
const categoryField = z.enum(Object.keys(uploadPermissions) as UploadCategory[], upload.errors.category);

export const uploadFileAction = async (_: FormState, form: FormData): Promise<FormState> =>
  submit(upload.saved, async () => {
    const member = await getActingMember("view_files");
    const submissionId = check(submissionField, text(form, "submission"));
    const category = check(categoryField, text(form, "category"));
    await addFile(member, { submissionId, category, file: await inspectFile(form.get("file")) });
    refresh();
  });

export async function removeFileAction(fileId: string) {
  const result = await attempt(async () => removeFile(await getActingMember("view_files"), check(idField, fileId)));
  refresh();
  return result;
}
