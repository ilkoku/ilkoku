import { findProviderByCode } from "@/server/commerce/payment-providers";
import { applyNotice } from "@/server/commerce/payments";

const refuse = (status: number, reason: string) => Response.json({ ok: false, reason }, { status });

/** Ödeme kuruluşunun sonuç bildirimi. İmzası doğrulanmayan bildirim hiçbir kaydı değiştirmez. */
export async function POST(request: Request, { params }: { params: Promise<{ provider: string }> }) {
  const provider = findProviderByCode((await params).provider);
  if (!provider) return refuse(404, "unknown_provider");

  const notice = await provider.readNotice(request.headers, await request.text()).catch((error: unknown) => {
    console.error("Ödeme bildirimi okunamadı:", error);
    return null;
  });
  if (!notice) return refuse(401, "invalid_signature");

  const result = await applyNotice(provider.code, notice);
  if (result.ok) return Response.json(result);
  return refuse(result.reason === "payment_not_found" ? 404 : 409, result.reason);
}
