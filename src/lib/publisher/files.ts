import type { PublisherFileCategory } from "@/generated/prisma/client";

import type { Permission } from "./permissions";

/** Yüklenebilen en büyük dosya; `next.config.ts` içindeki istek sınırı bundan biraz büyüktür. */
export const largestFile = 8 * 1024 * 1024;

export const acceptedFiles = ".pdf,.docx,.epub,.jpg,.jpeg,.png";

/** Yayınevinin ekleyebildiği belge türleri ve her birinin gerektirdiği yetki. */
export const uploadPermissions = {
  contract: "manage_contract",
  publication_plan: "manage_publication_plan",
  work_file: "decide_submission",
} as const satisfies Partial<Record<PublisherFileCategory, Permission>>;

export type UploadCategory = keyof typeof uploadPermissions;

export const uploadCategories = (permissions: readonly Permission[]) =>
  (Object.keys(uploadPermissions) as UploadCategory[]).filter((category) =>
    permissions.includes(uploadPermissions[category]),
  );
