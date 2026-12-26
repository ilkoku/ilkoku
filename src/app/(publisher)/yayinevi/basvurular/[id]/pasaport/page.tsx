import { notFound } from "next/navigation";

import { Passport } from "@/components/book/Passport";
import { PassportNotice } from "@/components/publisher/PassportNotice";
import { passportPage as page, publisherPaths } from "@/content/publisher";
import { workStatus } from "@/content/writer";
import { idField } from "@/server/form";
import { hasPermission, requireMember } from "@/server/publisher/access";
import { getSubmissionPassport } from "@/server/publisher/passport";

export const metadata = { title: page.seoTitle };

export default async function SubmissionPassportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const path = `${publisherPaths.submissions}/${id}`;
  const { member, age } = await requireMember(`${path}/pasaport`, "view_submission");
  const canOpen = hasPermission(member, "view_authorized_passport") && idField.safeParse(id).success;
  const found = canOpen ? await getSubmissionPassport(member, age, id) : null;
  if (!found) notFound();

  return (
    <>
      <PassportNotice member={member} source="submission" />
      <Passport
        work={found.work}
        state={{ label: workStatus[found.status], isPublic: found.status === "published" }}
        back={{ href: path, label: page.back.submission }}
      />
    </>
  );
}
