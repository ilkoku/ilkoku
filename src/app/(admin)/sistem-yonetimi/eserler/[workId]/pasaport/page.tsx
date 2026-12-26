import { notFound } from "next/navigation";

import { Passport } from "@/components/book/Passport";
import { adminPaths } from "@/content/admin/navigation";
import { workPage } from "@/content/admin/works";
import { workStatus } from "@/content/writer";
import { requireAdmin } from "@/server/admin/access";
import { findWorkPassport } from "@/server/catalog/books";
import { idField } from "@/server/form";

export const metadata = { title: "Eser Pasaportu | Yönetim" };

export default async function WorkPassportPage({ params }: { params: Promise<{ workId: string }> }) {
  const { workId } = await params;
  const path = `${adminPaths.works}/${workId}`;
  await requireAdmin(`${path}/pasaport`);
  const found = idField.safeParse(workId).success ? await findWorkPassport({ id: workId }) : null;
  if (!found) notFound();

  return (
    <Passport
      work={found.work}
      state={{ label: workStatus[found.status], isPublic: found.status === "published" }}
      back={{ href: path, label: workPage.passportBack }}
    />
  );
}
