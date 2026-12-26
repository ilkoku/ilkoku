import Link from "next/link";

import { DeskFilterForm } from "@/components/publisher/DeskFilterForm";
import { OfferList } from "@/components/publisher/OfferList";
import styles from "@/components/publisher/publisher.module.css";
import { SectionHeading } from "@/components/publisher/SectionHeading";
import { SubmissionCard } from "@/components/publisher/SubmissionCard";
import { Pages } from "@/components/reader/Paging";
import desk from "@/components/writer/desk.module.css";
import { EmptyState } from "@/components/writer/EmptyState";
import { StatLine } from "@/components/writer/StatLine";
import { WriterHero } from "@/components/writer/WriterHero";
import { deskPage as page, publisherPaths, roleLabels } from "@/content/publisher";
import type { SearchParams } from "@/lib/catalog/query";
import { shortDate } from "@/lib/format";
import { deskHref, readDeskFilters, type DeskFilters } from "@/lib/publisher/desk-filters";
import { requireUser } from "@/server/account/session";
import { getMember, hasClosedPublisher, hasPermission, requireMember, type Member } from "@/server/publisher/access";
import { getSentOffers } from "@/server/publisher/offers";
import { getDesk, getDeskCounts } from "@/server/publisher/submissions";

export const metadata = { title: page.seoTitle };

async function Submissions({ member, filters }: { member: Member; filters: DeskFilters }) {
  const counts = await getDeskCounts(member.publisherId);
  const { items, total, page: current, pageCount, genres, events } = await getDesk(member, filters);
  const offers = await getSentOffers(member, true);
  const { stats, pool, offers: sent, activity } = page;
  // Yazar başvurusu kapalı: başvuru kutuları yalnız eskiden kalan başvuru varsa görünür.
  const shown = (Object.keys(stats) as (keyof typeof stats)[]).filter(
    (name) => (name !== "pending" && name !== "reviewing") || counts[name] > 0,
  );
  const hasProcess = genres.length > 0 || total > 0 || events.length > 0;

  return (
    <>
      <StatLine
        stats={shown.map((name) => ({
          label: stats[name].label,
          value: (
            <Link href={stats[name].href} aria-label={`${stats[name].label}: ${counts[name]}`}>
              {counts[name]}
            </Link>
          ),
        }))}
      />

      <section className={styles.section} aria-labelledby="teklifler">
        <SectionHeading id="teklifler" eyebrow={sent.eyebrow} title={stats.offered.label} text={sent.text} />
        {offers.length > 0 ? <OfferList offers={offers} /> : null}
        <nav className={styles.buttons} aria-label="Teklif bağlantıları">
          {hasPermission(member, "discover_works") ? (
            <Link className={desk.primary} href={publisherPaths.works}>
              {sent.discover}
            </Link>
          ) : null}
          <Link className={desk.outline} href={publisherPaths.offers}>
            {sent.all}
          </Link>
        </nav>
      </section>

      <section className={styles.section} aria-labelledby="basvurular">
        <SectionHeading id="basvurular" eyebrow={pool.eyebrow} title={pool.title}>
          <strong>{total} sonuç</strong>
        </SectionHeading>
        {hasProcess ? <DeskFilterForm filters={filters} genres={genres} /> : null}
        {items.length > 0 ? (
          <ul className={styles.list}>
            {items.map((submission) => (
              <SubmissionCard key={submission.id} submission={submission} />
            ))}
          </ul>
        ) : (
          <EmptyState icon="✦" {...(hasProcess ? { title: pool.empty, text: pool.emptyText } : pool.first)} />
        )}
        <Pages page={current} pageCount={pageCount} hrefOf={(target) => deskHref(filters, target)} />
      </section>

      <section className={styles.section} aria-labelledby="aktiviteler">
        <SectionHeading id="aktiviteler" eyebrow={activity.eyebrow} title={activity.title} />
        {events.length > 0 ? (
          <ul className={styles.activity}>
            {events.map(({ id, title, actor, createdAt }) => (
              <li key={id}>
                <strong>{title}</strong>
                <time dateTime={createdAt}>{shortDate(createdAt)}</time>
                <span>{actor ?? activity.system}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.empty}>{activity.empty}</p>
        )}
      </section>
    </>
  );
}

export default async function PublisherDeskPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const user = await requireUser(publisherPaths.desk);
  if (user.role === "publisher" && !(await getMember(user.id))) {
    return <EmptyState icon="✦" {...((await hasClosedPublisher(user.id)) ? page.closed : page.missing)} />;
  }

  const { member } = await requireMember(publisherPaths.desk);
  const links = page.links.filter(({ needs }) => !needs || hasPermission(member, needs));

  return (
    <>
      <WriterHero eyebrow={page.eyebrow} title={member.publisher} text={page.text(roleLabels[member.role])}>
        <nav className={styles.links} aria-label="Hızlı bağlantılar">
          {links.map(({ label, href }) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
      </WriterHero>
      {hasPermission(member, "view_submission") ? (
        <Submissions member={member} filters={readDeskFilters(await searchParams)} />
      ) : (
        <EmptyState icon="✦" {...page.guest} />
      )}
    </>
  );
}
