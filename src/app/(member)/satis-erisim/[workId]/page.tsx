import Link from "next/link";
import { notFound } from "next/navigation";

import styles from "@/components/writer/commerce/commerce.module.css";
import { CommerceHero } from "@/components/writer/commerce/parts";
import { AccessStep, AgreementStep, FinalStep, ModelStep } from "@/components/writer/commerce/SaleSteps";
import desk from "@/components/writer/desk.module.css";
import { workSalePage as page } from "@/content/commerce";
import { getWorkSale } from "@/server/commerce/writer-sales";
import { requireWriter } from "@/server/writer/access";

export const metadata = { title: page.seoTitle };

/** Sıradaki eksik adım; ilk üçü bittiyse son onay. */
function nextStep({ isPlanned, sale, isAccepted }: NonNullable<Awaited<ReturnType<typeof getWorkSale>>>) {
  if (!isPlanned) return "access";
  if (!sale) return "model";
  return isAccepted ? "final" : "agreement";
}

export default async function WorkSalePage({ params }: { params: Promise<{ workId: string }> }) {
  const { workId } = await params;
  const { id: authorId } = await requireWriter(`/satis-erisim/${workId}`);
  const work = await getWorkSale(authorId, workId);
  if (!work) notFound();

  const { sale, lastConsent } = work;
  const next = nextStep(work);
  const isConfirmed = sale?.status === "active" || sale?.status === "ready";
  const notice = lastConsent?.publicationModel === "paid" ? page.pendingChanges : page.unconfirmed;

  return (
    <>
      <CommerceHero eyebrow={page.eyebrow} title={work.title} text={page.text}>
        <Link className={desk.outline} href="/satis-erisim/odeme-vergi-bilgileri">
          {page.billing}
        </Link>
        <Link href="/satis-erisim">{page.back}</Link>
      </CommerceHero>
      {isConfirmed ? null : <p className={styles.notice}>{notice}</p>}
      <div className={styles.steps}>
        <AccessStep work={work} isOpen={next === "access"} />
        <ModelStep work={work} isOpen={next === "model"} />
        <AgreementStep work={work} isOpen={next === "agreement"} />
        <FinalStep work={work} isOpen={next === "final"} />
      </div>
      {work.isPriced ? null : <p className={styles.note}>{page.preparation}</p>}
    </>
  );
}
