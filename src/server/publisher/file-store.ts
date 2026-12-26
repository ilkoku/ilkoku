import "server-only";

import { filesPage } from "@/content/publisher";
import { largestFile } from "@/lib/publisher/files";
import { AccountError } from "@/server/account/error";
import { db, type Transaction } from "@/server/db";

/*
 * Yüklenen dosyalar veritabanında, sitenin açık görsellerinden ayrı bir bölmede parça parça durur.
 * Parçaların adresi yoktur; yalnız yetkisi denetlenen indirme ucu okur.
 */
const namespace = "publisher_file";
const addressPrefix = "ilkoku:";
const partSize = 1024 * 1024;

export const addressOf = (fileId: string) => addressPrefix + fileId;

export const isStored = (address: string) => address.startsWith(addressPrefix);

const startsWith = (bytes: Buffer, signature: string) => bytes.subarray(0, signature.length).equals(Buffer.from(signature, "latin1"));
const isZipWith = (bytes: Buffer, entry: string) => startsWith(bytes, "PK\x03\x04") && bytes.includes(entry);

const kinds: { extensions: string[]; mimeType: string; matches: (bytes: Buffer) => boolean }[] = [
  { extensions: ["pdf"], mimeType: "application/pdf", matches: (bytes) => startsWith(bytes, "%PDF-") },
  {
    extensions: ["docx"],
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    matches: (bytes) => isZipWith(bytes, "word/"),
  },
  {
    extensions: ["epub"],
    mimeType: "application/epub+zip",
    matches: (bytes) => isZipWith(bytes, "application/epub+zip"),
  },
  { extensions: ["jpg", "jpeg"], mimeType: "image/jpeg", matches: (bytes) => startsWith(bytes, "\xff\xd8\xff") },
  { extensions: ["png"], mimeType: "image/png", matches: (bytes) => startsWith(bytes, "\x89PNG\r\n") },
];

/** Klasör yolu ve görünmeyen karakterler addan atılır; uzantı korunur. */
function cleanName(name: string, extension: string) {
  const base = name
    .slice(0, name.length - extension.length - 1)
    .replace(/[\p{C}/\\]+/gu, " ")
    .trim()
    .slice(0, 180);
  return `${base || "dosya"}.${extension}`;
}

/** Dosyanın bildirdiği türe güvenilmez: uzantısı ve içeriği aynı türü göstermelidir. */
export async function inspectFile(file: FormDataEntryValue | null) {
  const { errors } = filesPage.upload;
  if (!(file instanceof File) || file.size === 0) throw new AccountError(errors.missing);
  if (file.size > largestFile) throw new AccountError(errors.size);

  const bytes = Buffer.from(await file.arrayBuffer());
  const extension = file.name.split(".").at(-1)?.toLowerCase() ?? "";
  const kind = kinds.find(({ extensions }) => extensions.includes(extension));
  if (!kind?.matches(bytes)) throw new AccountError(errors.type);
  return { bytes, fileName: cleanName(file.name, extension), mimeType: kind.mimeType };
}

export type UploadedFile = Awaited<ReturnType<typeof inspectFile>>;

/** Parçalar, veritabanının tek seferde aldığı en büyük paketi aşmasın diye ayrı ayrı yazılır. */
export async function storeFile(transaction: Transaction, id: string, bytes: Buffer, updatedById: string) {
  for (let part = 0; part * partSize < bytes.length; part += 1) {
    await transaction.siteContent.create({
      data: {
        namespace,
        contentKey: `${id}_${String(part).padStart(3, "0")}`,
        valueType: "base64",
        valueJson: bytes.subarray(part * partSize, (part + 1) * partSize).toString("base64"),
        updatedById,
      },
    });
  }
}

/** Dosyanın içeriği; eksik ya da bozuksa boş. */
export async function readFile(id: string, size: number) {
  const parts = await db().siteContent.findMany({
    where: { namespace, contentKey: { startsWith: `${id}_` } },
    orderBy: { contentKey: "asc" },
    select: { valueJson: true },
  });
  const bytes = Buffer.concat(parts.map(({ valueJson }) => Buffer.from(valueJson, "base64")));
  return bytes.length === size ? bytes : null;
}
