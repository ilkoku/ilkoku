import "server-only";

import type { AgeAccess } from "@/server/age/access";
import { findWorkPassport } from "@/server/catalog/books";
import { db } from "@/server/db";
import { visibleWork } from "@/server/reader/visible";

import { getMember, hasPermission, type Member } from "./access";
import { deskSubmissions } from "./submissions";

export type PassportSource = "discovery" | "shared" | "submission";

const hasShared = async (member: Member, workId: string) =>
  hasPermission(member, "view_shared_items") &&
  (await db().publisherDiscoveryShareRecipient.count({ where: { membershipId: member.id, share: { is: { workId } } } })) > 0;

/** Keşifteki ya da üyeyle paylaşılmış eserin pasaportu. */
export async function getWorkPassport(member: Member, age: AgeAccess, workId: string) {
  const source: PassportSource | null = hasPermission(member, "discover_works") ? "discovery" : (await hasShared(member, workId)) ? "shared" : null;
  if (!source) return null;
  const found = await findWorkPassport({ AND: [visibleWork(age.canReadAdult), { id: workId }] });
  return found && { ...found, source };
}

/** Yayınevine başvurulan eserin pasaportu; eser yayından kalksa da başvuru süresince açılır. */
export const getSubmissionPassport = ({ publisherId }: Member, age: AgeAccess, submissionId: string) =>
  findWorkPassport({
    archivedAt: null,
    publisherSubmissions: { some: { ...deskSubmissions(publisherId), id: submissionId } },
    ...(age.canReadAdult ? {} : { contentRating: { not: "adult_18" } }),
  });

/** Sözleşme aşamasındaki eserde yayınevinin yetkili üyesi ücretli bölümleri de okur. */
export async function hasContractAccess(userId: string, slug: string) {
  const member = await getMember(userId);
  if (!member || !hasPermission(member, "view_authorized_content")) return false;
  const contracted = await db().publisherSubmission.count({
    where: {
      publisherId: member.publisherId,
      status: "accepted",
      archivedAt: null,
      work: { is: { slug } },
      contract: { is: { status: { in: ["sent", "accepted"] } } },
    },
  });
  return contracted > 0;
}
