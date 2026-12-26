import { notFound } from "next/navigation";

import { Passport } from "@/components/book/Passport";
import { workStatus } from "@/content/writer";
import { findOwnPassport } from "@/server/catalog/books";
import { requireWriter } from "@/server/writer/access";

type Props = { params: Promise<{ workId: string }> };

export const metadata = { title: "Eser Pasaportu | İlkOku" };

export default async function OwnPassportPage({ params }: Props) {
  const { workId } = await params;
  const { id } = await requireWriter(`/eserlerim/${workId}/pasaport`);
  const found = await findOwnPassport(id, workId);
  if (!found) notFound();

  return (
    <Passport
      work={found.work}
      state={{ label: workStatus[found.status], isPublic: found.status === "published" }}
      back={{ href: "/eserlerim", label: "Eserlerime dön" }}
    />
  );
}
