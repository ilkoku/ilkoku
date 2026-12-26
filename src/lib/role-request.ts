import type { PublisherApplicationStatus, RoleRequestStatus } from "@/generated/prisma/client";

type Request = {
  status: RoleRequestStatus;
  publisherApplication: { verificationStatus: PublisherApplicationStatus } | null;
};

export type RequestState = RoleRequestStatus | "correction";

/** Düzeltme istenen başvuru yöneticiyi değil, başvuranı bekler. */
export const requestState = ({ status, publisherApplication }: Request): RequestState =>
  status === "pending" && publisherApplication?.verificationStatus === "changes_requested" ? "correction" : status;
