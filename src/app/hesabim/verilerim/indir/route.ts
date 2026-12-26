import { dataExport } from "@/content/account";
import { dataPage } from "@/lib/data-page";
import { dateTime, tableTime } from "@/lib/format";
import { getMemberData } from "@/server/account/data-export";
import { getSession } from "@/server/account/session";

/** Üyenin kendi kayıtları, tek dosyada. */
export async function GET() {
  const session = await getSession();
  if (!session) {
    return new Response(dataExport.signedOut, {
      status: 401,
      headers: { "Cache-Control": "private, no-store", "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const { file } = dataExport;
  const { user } = session;
  const now = new Date();
  const page = dataPage({ ...file, note: file.made(dateTime(now)), sections: await getMemberData(user) });
  return new Response(page, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename="${file.name(user.publicId, tableTime(now).slice(0, 10))}"`,
      "Content-Type": "text/html; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
