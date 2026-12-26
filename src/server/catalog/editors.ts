import "server-only";

import { cache } from "react";

import { readJsonList } from "@/lib/json-list";
import { isKnownGenre } from "@/lib/writer/genres";
import { db } from "@/server/db";
import { activeEditor } from "@/server/editor/access";
import { commenterName } from "@/server/reading/comments";

/** Herkese açık listedeki editörler: başvurusu onaylı ve uzmanlık türünü seçmiş olanlar. */
export const getEditors = cache(async () => {
  const editors = await db().user.findMany({
    where: { ...activeEditor, profile: { is: { writingGenres: { not: null } } } },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      displayName: true,
      fullName: true,
      username: true,
      bio: true,
      profile: { select: { writingGenres: true } },
      _count: { select: { editorReviewAssignments: { where: { status: "completed" } } } },
    },
  });
  return editors
    .map(({ id, bio, profile, _count, ...editor }) => ({
      id,
      name: commenterName(editor),
      bio,
      genres: readJsonList(profile?.writingGenres).filter(isKnownGenre),
      completed: _count.editorReviewAssignments,
    }))
    .filter(({ genres }) => genres.length > 0);
});
