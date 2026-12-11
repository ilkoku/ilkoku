import type { Prisma } from "@/generated/prisma/client";
import { countWords } from "@/lib/word-count";

export { countWords };

export const completedPublishedWorkWhere = {
  archivedAt: null,
  publishedAt: {
    not: null,
  },
  status: "published",
  visibility: "public",
  chapters: {
    some: {
      archivedAt: null,
      publishedAt: {
        not: null,
      },
      status: "published",
    },
    none: {
      archivedAt: null,
      OR: [
        {
          publishedAt: null,
        },
        {
          status: {
            not: "published",
          },
        },
      ],
    },
  },
} satisfies Prisma.WorkWhereInput;

