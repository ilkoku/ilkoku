import { notFound } from "next/navigation";

import { Passport } from "@/components/book/Passport";
import { OfferPanel } from "@/components/publisher/OfferPanel";
import { PassportNotice } from "@/components/publisher/PassportNotice";
import { passportPage as page, publisherPaths } from "@/content/publisher";
import { workStatus } from "@/content/writer";
import { idField } from "@/server/form";
import { hasPermission, requireMember } from "@/server/publisher/access";
import { getLatestOffer } from "@/server/publisher/offers";
import { getWorkPassport } from "@/server/publisher/passport";

export const metadata = { title: page.seoTitle };

export default async function WorkPassportPage({ params }: { params: Promise<{ workId: string }> }) {
  const { workId } = await params;
  const { member, age } = await requireMember(`${publisherPaths.works}/${workId}/pasaport`, "view_authorized_passport");
  const found = idField.safeParse(workId).success ? await getWorkPassport(member, age, workId) : null;
  if (!found) notFound();

  const { work, source } = found;
  return (
    <>
      <PassportNotice member={member} source={source} />
      {hasPermission(member, "decide_submission") ? (
        <OfferPanel workId={workId} title={work.title} offer={await getLatestOffer(member, workId)} />
      ) : null}
      <Passport
        work={work}
        state={{ label: workStatus.published, isPublic: true }}
        back={{ href: source === "shared" ? publisherPaths.shared : publisherPaths.works, label: page.back[source] }}
      />
    </>
  );
}
