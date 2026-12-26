export type SubmissionStatus = "pending" | "reviewing" | "accepted" | "rejected" | "withdrawn";

export type Publisher = {
  id: string;
  name: string;
  description: string | null;
  websiteUrl: string | null;
  logoUrl: string | null;
};

export type Offer = {
  id: string;
  status: "pending" | "rejected" | "withdrawn";
  publisher: string;
  work: string;
  message: string;
  submittedAt: string;
};

/** Yazarın bir yayıneviyle süren ya da bitmiş süreci. Yayınevinin yalnız kendisine gönderdiği sözleşme görünür. */
export type Submission = {
  id: string;
  publisherId: string;
  publisher: string;
  work: string;
  status: SubmissionStatus;
  coverLetter: string;
  note: string | null;
  submittedAt: string;
  updatedAt: string;
  contract: {
    status: "sent" | "accepted" | "rejected";
    version: number;
    royalty: string;
    advance: number | null;
    months: number;
    territory: string;
    notes: string | null;
    sentAt: string | null;
  } | null;
  plan: {
    status: "planning" | "preproduction" | "production" | "distribution" | "published";
    cover: "not_started" | "in_progress" | "completed";
    layout: "not_started" | "in_progress" | "completed";
    isbn: string | null;
    printRun: number | null;
    targetDate: string | null;
  } | null;
};
