import "server-only";

import { workSalePage } from "@/content/commerce";
import { sha256 } from "@/server/account/token";
import { AccountError } from "@/server/account/error";
import { db, isDuplicate } from "@/server/db";

export const authorAgreementCode = "ILKOKU_AUTHOR_PUBLICATION_ACCESS";
const agreementType = "author_publication_access";

/** Yazarların yayın için kabul ettiği yürürlükteki sözleşme; yönetim henüz açmadıysa boş. */
export async function getAuthorAgreement() {
  const template = await db().contractTemplate.findFirst({
    where: { code: authorAgreementCode, active: true, lifecycleStatus: "active", targetRole: "writer" },
    select: { title: true, body: true, version: true },
  });
  return template && { ...template, version: String(template.version), hash: sha256(template.body) };
}

export type Agreement = NonNullable<Awaited<ReturnType<typeof getAuthorAgreement>>>;

export const hasAccepted = async (authorId: string, { version, hash }: Agreement) =>
  (await db().authorAgreement.count({
    where: { authorId, agreementType, agreementVersion: version, documentHash: hash, status: "accepted" },
  })) > 0;

/** Yazarın okuduğu metni (`readHash`) kabul ettiğini kaydeder; metin bu arada değiştiyse kabul alınmaz. */
export async function acceptAgreement(
  authorId: string,
  readHash: string,
  visitor: { ip: string | null; userAgent: string | null },
) {
  const texts = workSalePage.agreement;
  const agreement = await getAuthorAgreement();
  if (!agreement) throw new AccountError(texts.unavailable);
  if (agreement.hash !== readHash) throw new AccountError(texts.changed);
  if (await hasAccepted(authorId, agreement)) return;

  try {
    await db().authorAgreement.create({
      data: {
        authorId,
        agreementType,
        agreementVersion: agreement.version,
        documentHash: agreement.hash,
        ipAddress: visitor.ip,
        userAgent: visitor.userAgent,
      },
    });
  } catch (error) {
    // Bu sürüm için geri alınmış ya da başka metne ait bir kayıt duruyor.
    if (isDuplicate(error)) throw new AccountError(texts.locked);
    throw error;
  }
}
