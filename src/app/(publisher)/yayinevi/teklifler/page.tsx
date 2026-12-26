import Link from "next/link";

import { OfferList } from "@/components/publisher/OfferList";
import styles from "@/components/publisher/publisher.module.css";
import { WriterHero } from "@/components/writer/WriterHero";
import { deskPage, publisherPaths } from "@/content/publisher";
import { requireMember } from "@/server/publisher/access";
import { getSentOffers } from "@/server/publisher/offers";

const { offers: page } = deskPage;

export const metadata = { title: page.seoTitle };

export default async function OffersPage() {
  const { member } = await requireMember(publisherPaths.offers, "view_submission");

  return (
    <>
      <WriterHero eyebrow={page.eyebrow} title={page.title} text={page.text}>
        <nav className={styles.links} aria-label="Hızlı bağlantılar">
          <Link href={publisherPaths.works}>{page.discover}</Link>
        </nav>
      </WriterHero>
      <OfferList offers={await getSentOffers(member)} />
    </>
  );
}
