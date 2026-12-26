import { professionalReview } from "@/content/feedback";

import type { ReviewStatus } from "./types";

export type FeedbackStatus = "unread" | "read" | "archived";

export type FeedbackReport = {
  id: string;
  title: string;
  content: string;
  category: string;
  editor: string;
  isImportant: boolean;
  createdAt: string;
  /** Yalnız profesyonel incelemede: raporun kaçıncı editörden geldiği. */
  stage: "first" | "second";
  /** Notun ait olduğu bölüm; eserin geneliyse boş. */
  chapter: { title: string; itemId: string | null } | null;
};

/** Listedeki bir satır: tek editör notu ya da bir eserin profesyonel inceleme dosyası. */
export type FeedbackEntry = {
  id: string;
  work: { id: string; title: string; isArchived: boolean };
  isProfessional: boolean;
  status: FeedbackStatus;
  isImportant: boolean;
  createdAt: string;
  reports: FeedbackReport[];
};

/** Editörde süren inceleme; raporlar bitince listeye düşer. */
export type ReviewProgress = { workId: string; title: string; status: Exclude<ReviewStatus, "not_requested" | "completed"> };

export const reviewTexts = ({ reports }: FeedbackEntry) =>
  reports.length > 1 ? professionalReview.double : professionalReview.single;

export const isArchived = ({ status }: FeedbackEntry) => status === "archived";
export const isUnread = ({ status }: FeedbackEntry) => status === "unread";
