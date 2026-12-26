import type {
  ProductionTaskStatus,
  PublicationPlanStatus,
  PublisherFileCategory,
  PublisherInvitationStatus,
  PublisherMemberRole,
  PublisherPermissionRequestStatus,
  PublisherSubmissionEventType,
  PublisherSubmissionOrigin,
  PublisherSubmissionStatus,
  PublishingContractStatus,
} from "@/generated/prisma/client";
import type { ContentRating } from "@/lib/catalog";
import type { MemberAuthor, ReviewStatus } from "@/lib/reader/types";

import type { InterestKind } from "./interests";
import type { CustomPermission } from "./permissions";

/** Keşif ve koleksiyon listelerindeki eser. */
export type PublisherWork = {
  id: string;
  slug: string;
  title: string;
  genre: string | null;
  rating: ContentRating;
  coverUrl: string | null;
  author: { name: string; username: string | null };
  review: ReviewStatus;
  chapterCount: number;
  readerCount: number;
  favoriteCount: number;
  commentCount: number;
  saleLabel: string;
  publishedAt: string;
  interests: InterestKind[];
  /** Editör incelemesi istenebilir mi: bütün bölümleri yayında mı? */
  isFinished: boolean;
  hasOpenRequest: boolean;
  /** Yayınevinin bu eserdeki açık teklifi ya da süreci. */
  process: { id: string; status: "pending" | "reviewing" | "accepted" } | null;
  /** Koleksiyonlarda kaydın eklendiği gün. */
  savedAt: string | null;
};

export type PublisherAuthor = MemberAuthor & {
  interests: InterestKind[];
  savedAt: string | null;
};

export type DeskSubmission = {
  id: string;
  title: string;
  author: string;
  genre: string | null;
  status: PublisherSubmissionStatus;
  review: ReviewStatus;
  saleLabel: string;
  contract: PublishingContractStatus | null;
  plan: PublicationPlanStatus | null;
  coverLetter: string;
  submittedAt: string;
  updatedAt: string;
};

export type SubmissionEvent = {
  id: string;
  type: PublisherSubmissionEventType;
  title: string;
  detail: string | null;
  actor: string | null;
  createdAt: string;
};

export type PublisherFile = {
  canRemove: boolean;
  id: string;
  name: string;
  category: PublisherFileCategory;
  mimeType: string;
  size: number;
  uploader: string | null;
  work: string;
  createdAt: string;
};

export type PublicationPlan = {
  status: PublicationPlanStatus;
  coverStatus: ProductionTaskStatus;
  layoutStatus: ProductionTaskStatus;
  isbn: string | null;
  printRun: number | null;
  notes: string | null;
  targetPublicationDate: Date | null;
};

export type SavedPlan = PublicationPlan & { updatedAt: Date };

export type ContractTerms = { royalty: number; advance: number | null; months: number; territory: string; notes: string | null };

export type SubmissionDetail = {
  id: string;
  origin: PublisherSubmissionOrigin;
  status: PublisherSubmissionStatus;
  coverLetter: string;
  note: string | null;
  submittedAt: string;
  updatedAt: string;
  /** Yazarın adresi, teklif kabul edilene dek boştur. */
  author: { name: string; email: string | null };
  work: {
    id: string;
    slug: string;
    title: string;
    description: string | null;
    genre: string | null;
    review: ReviewStatus;
    chapterCount: number;
    /** Yayından kalkan eserin sayfası açılmaz. */
    isOpen: boolean;
  };
  /** Taslak sözleşmenin koşulları yayınevine gösterilmez. */
  contract: { status: PublishingContractStatus; version: number; terms: ContractTerms | null } | null;
  plan: SavedPlan | null;
  events: SubmissionEvent[];
  /** Görme yetkisi yoksa boş. */
  reports: { id: string; stage: 1 | 2; editor: string; category: string; title: string; content: string }[] | null;
  files: PublisherFile[] | null;
};

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: PublisherMemberRole;
  isActive: boolean;
  isSelf: boolean;
  permissions: CustomPermission[];
};

export type TeamInvitation = {
  id: string;
  email: string;
  role: PublisherMemberRole;
  status: PublisherInvitationStatus;
  permissions: CustomPermission[];
  invitedBy: string;
  acceptedBy: string | null;
  createdAt: string;
  expiresAt: string;
};

export type PermissionRequest = {
  id: string;
  permission: CustomPermission;
  status: PublisherPermissionRequestStatus;
  requester: string;
  note: string | null;
  reviewNote: string | null;
  reviewer: string | null;
  createdAt: string;
  reviewedAt: string | null;
};

export type ShareEntity = "work" | "author";
export type ShareRecipient = { id: string; name: string; role: PublisherMemberRole };

export type SharedItem = {
  id: string;
  kind: ShareEntity;
  title: string;
  href: string;
  sender: string;
  note: string;
  sharedAt: string;
  readAt: string | null;
  workId: string | null;
};
