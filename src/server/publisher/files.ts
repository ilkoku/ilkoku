import "server-only";

import { randomUUID } from "node:crypto";

import { filesPage } from "@/content/publisher";
import type { Prisma, PublisherFileCategory } from "@/generated/prisma/client";
import { uploadCategories, uploadPermissions, type UploadCategory } from "@/lib/publisher/files";
import type { PublisherFile } from "@/lib/publisher/types";
import { audit } from "@/server/account/audit";
import { AccountError } from "@/server/account/error";
import { db, type Transaction } from "@/server/db";
import { authorName } from "@/server/reader/visible";

import { confirmMember, type Member } from "./access";
import { addressOf, isStored, readFile, storeFile, type UploadedFile } from "./file-store";

export const fileSelect = {
  id: true,
  fileName: true,
  category: true,
  mimeType: true,
  sizeBytes: true,
  createdAt: true,
  uploadedBy: { select: { id: true, displayName: true, fullName: true } },
} satisfies Prisma.PublisherFileSelect;

type FileRecord = Prisma.PublisherFileGetPayload<{ select: typeof fileSelect }>;

/** Belgeyi yükleyen ya da o tür belgeyi yöneten üye kaldırabilir. */
const canRemove = ({ userId, permissions }: Member, uploaderId: string | undefined, category: PublisherFileCategory) =>
  uploaderId === userId || uploadCategories(permissions).some((managed) => managed === category);

export const toFile = (file: FileRecord, work: string, member: Member): PublisherFile => ({
  id: file.id,
  name: file.fileName,
  category: file.category,
  mimeType: file.mimeType,
  size: Number(file.sizeBytes),
  uploader: file.uploadedBy && authorName(file.uploadedBy),
  work,
  createdAt: file.createdAt.toISOString(),
  canRemove: canRemove(member, file.uploadedBy?.id, file.category),
});

const openFiles = ({ publisherId }: Member) =>
  ({ archivedAt: null, submission: { is: { publisherId, archivedAt: null } } }) satisfies Prisma.PublisherFileWhereInput;

export async function getFiles(member: Member): Promise<PublisherFile[]> {
  const files = await db().publisherFile.findMany({
    where: openFiles(member),
    orderBy: { createdAt: "desc" },
    select: { ...fileSelect, submission: { select: { work: { select: { title: true } } } } },
  });
  return files.map(({ submission, ...file }) => toFile(file, submission.work.title, member));
}

const isWebAddress = (address: string) => ["http:", "https:"].includes(URL.parse(address)?.protocol ?? "");

type FileSource = "uploaded" | "removed" | "downloaded";

/** Dosya hareketi, eserin denetim kaydında durur. */
const record = (
  transaction: Transaction,
  { userId, publisherId }: Member,
  source: FileSource,
  file: { id: string; submissionId: string; workId: string },
) =>
  audit(transaction, {
    action: "work_status_changed",
    userId,
    entity: { type: "Work", id: file.workId },
    details: {
      source: `publisher_submission_file_${source}`,
      publisherFileId: file.id,
      publisherId,
      publisherSubmissionId: file.submissionId,
    },
  });

/** Dosya eklenebilen süreçler: reddedilmemiş ve geri çekilmemiş olanlar. */
const openSubmissions = ({ publisherId }: Member) =>
  ({ publisherId, archivedAt: null, status: { in: ["reviewing", "accepted"] } }) satisfies Prisma.PublisherSubmissionWhereInput;

export async function getUploadTargets(member: Member) {
  const submissions = await db().publisherSubmission.findMany({
    where: openSubmissions(member),
    orderBy: { updatedAt: "desc" },
    select: { id: true, work: { select: { title: true } }, author: { select: { displayName: true, fullName: true } } },
  });
  return submissions.map(({ id, work, author }) => ({ id, label: `${work.title} · ${authorName(author)}` }));
}

const largestCount = 50;

export type Upload = { submissionId: string; category: UploadCategory; file: UploadedFile };

export const addFile = (member: Member, { submissionId, category, file }: Upload) =>
  db().$transaction(
    async (transaction) => {
      await confirmMember(transaction, member, "view_files");
      await confirmMember(transaction, member, uploadPermissions[category]);
      await transaction.$queryRaw`SELECT id FROM PublisherSubmission WHERE id = ${submissionId} FOR UPDATE`;
      const submission = await transaction.publisherSubmission.findFirst({
        where: { ...openSubmissions(member), id: submissionId },
        select: { workId: true, _count: { select: { files: { where: { archivedAt: null } } } } },
      });
      const { errors } = filesPage.upload;
      if (!submission) throw new AccountError(errors.submission);
      if (submission._count.files >= largestCount) throw new AccountError(errors.count(largestCount));

      const id = randomUUID();
      const { bytes, fileName, mimeType } = file;
      await transaction.publisherFile.create({
        data: {
          id,
          submissionId,
          uploadedById: member.userId,
          category,
          fileName,
          mimeType,
          sizeBytes: bytes.length,
          storageUrl: addressOf(id),
        },
      });
      await storeFile(transaction, id, bytes, member.userId);
      await record(transaction, member, "uploaded", { id, submissionId, workId: submission.workId });
    },
    { timeout: 30_000 },
  );

/** Dosyayı listelerden kaldırır; kaydı ve içeriği silinmez. */
export const removeFile = (member: Member, id: string) =>
  db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "view_files");
    const file = await transaction.publisherFile.findFirst({
      where: { ...openFiles(member), id },
      select: { id: true, category: true, uploadedById: true, submission: { select: { id: true, workId: true } } },
    });
    if (!file) throw new AccountError(filesPage.problems.missing);
    if (!canRemove(member, file.uploadedById ?? undefined, file.category)) throw new AccountError(filesPage.remove.forbidden);

    await transaction.publisherFile.update({ where: { id }, data: { archivedAt: new Date() } });
    await record(transaction, member, "removed", { id, submissionId: file.submission.id, workId: file.submission.workId });
  });

export type OpenedFile = { url: string } | { bytes: Buffer; name: string; mimeType: string };

/** İndirme denetim kaydına yazılır; dosya bulunamazsa ya da açılamıyorsa nedenini döndürür. */
export async function openFile(member: Member, id: string): Promise<OpenedFile | { problem: "missing" | "invalid" }> {
  const file = await db().$transaction(async (transaction) => {
    await confirmMember(transaction, member, "download_files");
    const found = await transaction.publisherFile.findFirst({
      where: { ...openFiles(member), id },
      select: {
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        storageUrl: true,
        submission: { select: { id: true, workId: true } },
      },
    });
    if (found) {
      await record(transaction, member, "downloaded", {
        id,
        submissionId: found.submission.id,
        workId: found.submission.workId,
      });
    }
    return found;
  });
  if (!file) return { problem: "missing" };

  // Eski kayıtlardaki dosyalar sitenin dışında, kendi adreslerinde durur.
  if (!isStored(file.storageUrl)) return isWebAddress(file.storageUrl) ? { url: file.storageUrl } : { problem: "invalid" };
  const bytes = await readFile(id, Number(file.sizeBytes));
  return bytes ? { bytes, name: file.fileName, mimeType: file.mimeType } : { problem: "invalid" };
}
