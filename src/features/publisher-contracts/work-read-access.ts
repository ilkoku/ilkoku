import "server-only";

import { hasPublisherPermission } from "@/features/publisher-workspace/permissions";
import { getPublisherMembership } from "@/features/publisher-workspace/repository";
import { prisma } from "@/lib/prisma";

/**
 * Yayınevinin ücretli bir eseri okuma kipi.
 * - "preview_only": yalnız açık (ücretsiz önizleme) bölümler okunur.
 * - "contract": yayınevinin bu eser için teklifi/başvurusu kabul edildi ve
 *   sözleşme süreci başladı (reddedilmemiş sözleşme kaydı var); kilitli
 *   bölümler de okunur. Satın alma hakkı (WorkEntitlement) değildir, yalnız
 *   okuma kapısını açar.
 * - null: kullanıcı içerik görme yetkili bir yayınevi üyesi değil.
 */
export type PublisherWorkReadMode = "preview_only" | "contract";

export async function getPublisherWorkReadMode(input: {
  userId: string;
  workId: string;
}): Promise<PublisherWorkReadMode | null> {
  const membership = await getPublisherMembership(input.userId);

  if (
    !membership ||
    !hasPublisherPermission(
      membership.role,
      "view_authorized_content",
      membership.permissionOverrides,
    )
  ) {
    return null;
  }

  const submission = await prisma.publisherSubmission.findFirst({
    where: {
      archivedAt: null,
      publisherId: membership.publisherId,
      status: "accepted",
      workId: input.workId,
      contract: {
        is: {
          status: { in: ["draft", "sent", "accepted"] },
        },
      },
    },
    select: { id: true },
  });

  return submission ? "contract" : "preview_only";
}
