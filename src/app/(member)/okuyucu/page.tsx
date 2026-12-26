import Link from "next/link";

import night from "@/components/account/night.module.css";
import { ReadingDesk } from "@/components/reader/ReadingDesk";
import styles from "@/components/reader/reading-desk.module.css";
import { roleNames } from "@/content/account";
import { desk } from "@/content/reader";
import type { ReviewStatus } from "@/lib/reader/types";
import { getLatestRequest, needsCompanyDetails } from "@/server/account/role";
import { requireReader } from "@/server/reader/access";
import { getShelf, getUnreadWorks } from "@/server/reader/works";

export const metadata = { title: desk.seoTitle };

const shelfSize = 6;
/** Raflar, okurun henüz açmadığı son eserler arasından kurulur. */
const unreadLimit = 24;
const inReview: ReviewStatus[] = ["in_progress", "awaiting_second_editor", "second_in_progress"];

export default async function ReaderHomePage() {
  const { user, age } = await requireReader("/okuyucu");
  const reader = { id: user.id, ...age };
  const [request, continued, completed, unread] = await Promise.all([
    getLatestRequest(user.id),
    getShelf(reader, "continue", { sort: "recent" }),
    getShelf(reader, "completed", { sort: "completed" }),
    getUnreadWorks(reader, unreadLimit),
  ]);
  const pending = request?.status === "pending" ? request : null;
  const shelves = {
    fresh: unread.slice(0, shelfSize),
    inReview: unread.filter(({ review }) => inReview.includes(review)).slice(0, shelfSize),
    reviewed: unread.filter(({ review }) => review === "completed").slice(0, shelfSize),
    completed: completed.slice(0, shelfSize),
  };
  const counters = [
    { label: desk.counters.waiting, value: Math.min(continued.length, shelfSize) },
    { label: desk.counters.fresh, value: shelves.fresh.length },
    { label: desk.counters.completed, value: shelves.completed.length },
  ];

  return (
    <>
      <header className={styles.hero}>
        <div>
          <p className={night.eyebrow}>{desk.eyebrow}</p>
          <h1>{desk.greeting(user.fullName.trim().split(/\s+/)[0])}</h1>
          <p className={styles.lead}>{desk.text}</p>
          <nav aria-label="Hızlı bağlantılar">
            {desk.links.map(({ label, href }) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </nav>
        </div>
        <dl>
          {counters.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </header>
      {pending || !user.emailVerified ? (
        <ul className={styles.notes}>
          {pending ? (
            <li>
              {needsCompanyDetails(pending)
                ? desk.notes.incomplete(roleNames[pending.requestedRole])
                : desk.notes.pending(roleNames[pending.requestedRole])}{" "}
              <Link href="/hesabim#rol-basvurusu">{desk.notes.openRequest}</Link>
            </li>
          ) : null}
          {user.emailVerified ? null : (
            <li>
              {desk.notes.unverified} <Link href="/hesabim#e-posta">{desk.notes.verify}</Link>
            </li>
          )}
        </ul>
      ) : null}
      <ReadingDesk readerId={user.id} continued={continued.slice(0, shelfSize)} shelves={shelves} />
    </>
  );
}
