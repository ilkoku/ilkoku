import type { Metadata } from "next";
import Link from "next/link";

import { LegalDocument } from "@/components/legal/LegalDocument";
import { ReturnToRegister } from "@/components/legal/ReturnToRegister";
import styles from "@/components/legal/legal.module.css";
import { membershipAgreement as agreement } from "@/content/membership-agreement";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: agreement.seoTitle,
  description: agreement.seoDescription,
  path: agreement.path,
});

/** Kayıt sırasında okunan metin; dikkati dağıtmasın diye site menüsü yerine kısa bir çubuk taşır. */
export default function MembershipAgreementPage() {
  return (
    <>
      <header className={styles.bar}>
        <div className={styles.barRow}>
          <Link href="/">İlkOku</Link>
          <ReturnToRegister />
        </div>
      </header>
      <main>
        <LegalDocument
          path={agreement.path}
          menu={{ label: "İlgili yasal metinler", links: agreement.related }}
          eyebrow="İlkOku · Zorunlu üyelik metni"
          title={agreement.title}
          text={agreement.text}
          stamp={`Sürüm: ${agreement.version}`}
          opening={agreement.heading}
          sections={agreement.sections}
          footer={
            <>
              <strong>Önemli</strong>
              <span>{agreement.note}</span>
            </>
          }
        />
      </main>
    </>
  );
}
