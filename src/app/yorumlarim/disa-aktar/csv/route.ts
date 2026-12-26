import { writerComments } from "@/content/writer";
import { toCsv } from "@/lib/csv";
import { tableTime } from "@/lib/format";
import { getSession } from "@/server/account/session";
import { isWriter } from "@/server/writer/access";
import { getCommentRows } from "@/server/writer/comments";

export async function GET() {
  const session = await getSession();
  if (!session || !isWriter(session.user)) {
    return new Response("Erişim reddedildi.", { status: 403, headers: { "Cache-Control": "private, no-store" } });
  }

  const rows = await getCommentRows(session.user.id);
  const today = tableTime(new Date()).slice(0, 10);
  return new Response(toCsv([writerComments.csvColumns, ...rows]), {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename="ilkoku-yorumlar-${today}.csv"`,
      "Content-Type": "text/csv; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
