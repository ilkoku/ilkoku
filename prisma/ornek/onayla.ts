import type { Prisma } from "../../src/generated/prisma/client";
import { slugify } from "../../src/lib/slug";

import { nextPublicId, runOnTestDatabase, sampleAuthor } from "./deneme";

/*
 * Editör ya da yayınevi başvurusunu yönetici hesabı açmadan onaylar: npm run db:onayla -- uye@ornek.com
 * Yönetimdeki onaydan farkı, yeni yayınevine denenecek bir örnek başvuru da bırakmasıdır.
 */
const email = process.argv[2]?.trim().toLowerCase();

/** Örnek eser kuruluysa yayınevinin havuzu boş kalmasın diye örnek yazardan bir başvuru bırakır. */
async function addSampleSubmission(tx: Prisma.TransactionClient, publisherId: string) {
  const work = await tx.work.findFirst({
    where: { author: { is: { email: sampleAuthor } }, status: "published" },
    select: { id: true, authorId: true },
  });
  if (!work) return;

  await tx.publisherSubmission.create({
    data: {
      publisherId,
      workId: work.id,
      authorId: work.authorId,
      coverLetter:
        "Bu, deneme için bırakılmış örnek bir başvurudur. Eserimi yayın programınız için değerlendirmenizi isterim.",
    },
  });
}

/** Başvurudaki bilgilerle yayınevini açar ve başvuranı sahibi yapar. */
async function openPublisher(tx: Prisma.TransactionClient, roleRequestId: string, userId: string) {
  const application = await tx.publisherApplication.findUnique({ where: { roleRequestId } });
  if (!application) throw new Error("Başvurunun kurumsal bilgileri bulunamadı.");

  const publicId = await nextPublicId(tx, "publisher");
  const { id: publisherId } = await tx.publisher.create({
    data: {
      publicId,
      slug: `${slugify(application.publisherName)}-${publicId.slice(-6)}`,
      companyName: application.publisherName,
      legalCompanyName: application.legalCompanyName,
      companyType: application.companyType,
      establishmentYear: application.establishmentYear,
      taxOffice: application.taxOffice,
      taxNumber: application.taxNumber,
      registryNumber: application.mersisOrRegistryNumber,
      address: application.address,
      city: application.city,
      district: application.district,
      corporatePhone: application.corporatePhone,
      corporateEmail: application.corporateEmail,
      websiteUrl: application.websiteUrl,
      logoUrl: application.logoUrl,
      description: application.description,
      publicationCategories: application.publicationCategories,
      acceptsSubmissions: application.acceptsSubmissions,
      verified: true,
      members: { create: { userId, role: "owner" } },
    },
  });
  await tx.publisherApplication.update({
    where: { id: application.id },
    data: { publisherId, verificationStatus: "approved" },
  });
  await addSampleSubmission(tx, publisherId);
}

void runOnTestDatabase(async (prisma) => {
  if (!email) throw new Error("Üyenin e-postasını yaz: npm run db:onayla -- uye@ornek.com");

  const request = await prisma.roleRequest.findFirst({
    where: { user: { is: { email } }, requestedRole: { in: ["editor", "publisher"] }, status: "pending" },
    select: { id: true, userId: true, requestedRole: true },
  });
  if (!request) throw new Error(`${email} adresinin bekleyen bir editör ya da yayınevi başvurusu yok.`);

  const { id, userId, requestedRole: role } = request;
  await prisma.$transaction(async (tx) => {
    if (role === "publisher") await openPublisher(tx, id, userId);
    await tx.user.update({ where: { id: userId }, data: { role } });
    await tx.roleRequest.update({
      where: { id },
      data: { status: "approved", pendingKey: null, reviewedAt: new Date() },
    });
  });
  console.log(`${email} artık ${role === "editor" ? "editör" : "yayınevi sahibi"}.`);
});
