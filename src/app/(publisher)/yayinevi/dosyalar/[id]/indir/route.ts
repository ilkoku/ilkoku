import { filesPage, publisherMessages } from "@/content/publisher";
import { getSession } from "@/server/account/session";
import { idField } from "@/server/form";
import { getMember, hasPermission } from "@/server/publisher/access";
import { openFile } from "@/server/publisher/files";

const problem = (status: number, message: string) => Response.json({ message }, { status });

/** Dosyayı yetkili üyeye verir; sitenin dışındaki eski dosyada üyeyi adresine yollar. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) return problem(401, filesPage.problems.signedOut);
  const member = await getMember(session.userId);
  if (!member || !hasPermission(member, "download_files")) return problem(403, publisherMessages.forbidden);

  const id = idField.safeParse((await params).id);
  if (!id.success) return problem(404, filesPage.problems.missing);

  const file = await openFile(member, id.data);
  if ("problem" in file) return problem(file.problem === "missing" ? 404 : 410, filesPage.problems[file.problem]);

  const shared = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };
  if ("url" in file) return new Response(null, { status: 307, headers: { ...shared, Location: file.url } });
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      ...shared,
      "Content-Type": file.mimeType,
      // Dosya tarayıcıda açılmaz, indirilir: içindeki hiçbir şey sitenin sayfası gibi çalışamaz.
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
