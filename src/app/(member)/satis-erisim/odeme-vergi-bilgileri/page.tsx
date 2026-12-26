import Link from "next/link";

import { BillingForm } from "@/components/writer/commerce/BillingForm";
import styles from "@/components/writer/commerce/commerce.module.css";
import { CommerceHero } from "@/components/writer/commerce/parts";
import desk from "@/components/writer/desk.module.css";
import { billingPage as page, invoiceStatus } from "@/content/commerce";
import { dateTime } from "@/lib/format";
import { getBilling } from "@/server/commerce/billing";
import { requireWriter } from "@/server/writer/access";

export const metadata = { title: page.seoTitle };

export default async function BillingPage() {
  const { id } = await requireWriter("/satis-erisim/odeme-vergi-bilgileri");
  const billing = await getBilling(id);

  return (
    <>
      <CommerceHero eyebrow={page.eyebrow} title={page.title} text={page.text}>
        <Link className={desk.outline} href="/satis-erisim">
          {page.back}
        </Link>
      </CommerceHero>
      <section className={styles.panel}>
        <BillingForm billing={billing} />
      </section>
      {billing ? (
        <p className={styles.note}>
          Son kayıt: {dateTime(billing.updatedAt)}. Beyan edilen durum: <strong>{invoiceStatus[billing.invoiceStatus]}</strong>.
        </p>
      ) : null}
    </>
  );
}
