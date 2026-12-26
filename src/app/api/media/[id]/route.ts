import { z } from "zod";

import { hasDatabase } from "@/server/database-address";
import { db } from "@/server/db";

const blobSchema = z.object({
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]),
  base64: z.string(),
});

async function readBlob(id: string) {
  if (!hasDatabase()) return null;
  const row = await db().siteContent.findUnique({
    where: { namespace_contentKey: { namespace: "media_blob", contentKey: `blob_${id}` } },
    select: { valueJson: true, status: true },
  });
  if (row?.status !== "published") return null;
  try {
    return blobSchema.safeParse(JSON.parse(row.valueJson)).data ?? null;
  } catch {
    return null;
  }
}

/** Veritabanındaki medya kitaplığı: kapaklar ve sayfa görselleri. */
export async function GET(_: Request, { params }: RouteContext<"/api/media/[id]">) {
  const blob = await readBlob((await params).id);
  if (!blob) return new Response(null, { status: 404 });

  return new Response(Buffer.from(blob.base64, "base64"), {
    headers: {
      "Cache-Control": "public, max-age=3600",
      "Content-Disposition": "inline",
      "Content-Type": blob.mimeType,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
