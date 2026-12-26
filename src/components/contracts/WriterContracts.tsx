import Link from "next/link";

import night from "@/components/account/night.module.css";
import { contractsPage } from "@/content/contracts";
import { publishersPage } from "@/content/publishers";
import { getAuthorAgreement, hasAccepted } from "@/server/commerce/agreement";
import { getPublishingContracts } from "@/server/writer/publishers";

import styles from "./contracts.module.css";

const texts = contractsPage.writer;

type Card = { href: string; title: string; status: string; label: string; about: string; version: string | number };

/** Yazarın yayınevi sözleşmeleri ve kabul ettiği Yazar Yayın ve Erişim Sözleşmesi. */
export async function WriterContracts({ authorId }: { authorId: string }) {
  const [contracts, agreement] = [await getPublishingContracts(authorId), await getAuthorAgreement()];
  const cards: Card[] = contracts.map(({ id, publisher, work, status, version }) => ({
    href: `/yayinevleri#surec-${id}`,
    title: texts.publishing(publisher),
    status,
    label: publishersPage.contract[status],
    about: work,
    version,
  }));
  if (agreement && (await hasAccepted(authorId, agreement))) {
    const { title, version } = agreement;
    cards.push({ href: "/satis-erisim", title, status: "accepted", label: texts.accepted, about: texts.agreement, version });
  }

  return (
    <section className={styles.section} aria-label={texts.title}>
      <header>
        <div>
          <p className={night.eyebrow}>{texts.eyebrow}</p>
          <h2>{texts.title}</h2>
        </div>
        <span className={styles.count}>{cards.length}</span>
      </header>
      {cards.length > 0 ? (
        <div className={styles.list}>
          {cards.map(({ href, title, status, label, about, version }) => (
            <Link key={href} href={href} className={styles.card}>
              <div>
                <span className={styles.status} data-status={status}>
                  {label}
                </span>
                <small>{about}</small>
              </div>
              <h3>{title}</h3>
              <p>{texts.version(version)}</p>
              <strong>{contractsPage.completed.open} →</strong>
            </Link>
          ))}
        </div>
      ) : (
        <p className={styles.empty}>{texts.empty}</p>
      )}
    </section>
  );
}
