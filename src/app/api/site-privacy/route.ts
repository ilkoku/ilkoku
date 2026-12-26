import { getPrivacySettings } from "@/server/site/privacy";

/** Çerez izni ve ziyaret ölçümü ayarları; sayfalar durağan kaldığı için tarayıcı ayrıca sorar. */
export async function GET() {
  return Response.json(await getPrivacySettings(), { headers: { "Cache-Control": "no-store" } });
}
