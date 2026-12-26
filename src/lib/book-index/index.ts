export type * from "./types";

export const emptySnapshot = { observedAt: null, rows: [] };

/** Başlıklardaki yıl, verinin alındığı yıldır; henüz veri yoksa bu yıl. */
export const yearOf = ({ observedAt }: { observedAt: string | null }) =>
  (observedAt ?? new Date().toISOString()).slice(0, 4);
