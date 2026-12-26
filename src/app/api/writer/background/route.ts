import { getSession } from "@/server/account/session";
import { readBackgroundImage } from "@/server/writer/desk-settings";

/** Yazarın kendi arka planı. Kimin görselinin isteneceği adresten değil oturumdan bilinir. */
export async function GET() {
  const session = await getSession();
  const image = session && (await readBackgroundImage(session.user.id));
  if (!image) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image), {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": "inline",
      "Content-Type": "image/webp",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
