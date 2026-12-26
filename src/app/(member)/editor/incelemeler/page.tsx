import Link from "next/link";
import { redirect } from "next/navigation";

import { AcceptInvitation } from "@/components/editor/AcceptInvitation";
import { ReviewItem } from "@/components/editor/ReviewItem";
import styles from "@/components/editor/reviews.module.css";
import { EmptyState } from "@/components/writer/EmptyState";
import { WriterHero } from "@/components/writer/WriterHero";
import { editorEyebrow, reviewPaths, reviewsPage as page } from "@/content/editor";
import type { SearchParams } from "@/lib/catalog/query";
import type { ReviewView } from "@/lib/editor/types";
import { requireEditor } from "@/server/editor/access";
import { getOpenInvitations } from "@/server/editor/invitation";
import { getReviews } from "@/server/editor/reviews";
import { getSecondEditors } from "@/server/editor/second-editor";

export const metadata = { title: page.seoTitle };

const views: ReviewView[] = ["first", "second", "completed"];

function viewOf({ asama, durum }: SearchParams): ReviewView | null {
  if (durum === "tamamlanan") return "completed";
  if (asama === "ikinci") return "second";
  return asama === "birinci" ? "first" : null;
}

export default async function ReviewsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const view = viewOf(await searchParams);
  if (!view) redirect(reviewPaths.first);

  const { user } = await requireEditor(reviewPaths[view]);
  const reviews = await getReviews(user.id, view);
  const invitations = view === "second" ? await getOpenInvitations(user) : [];
  const { title, text, empty } = page.views[view];

  return (
    <>
      <WriterHero eyebrow={editorEyebrow} title={title} text={text} isPlain />
      <nav className={styles.tabs} aria-label={page.tabs}>
        {views.map((other) => (
          <Link key={other} href={reviewPaths[other]} aria-current={other === view ? "page" : undefined}>
            {page.views[other].tab}
          </Link>
        ))}
      </nav>
      {invitations.map(({ id, inviter, title: work }) => (
        <section key={id} className={styles.invitation}>
          <p>{page.invitation(inviter, work)}</p>
          <AcceptInvitation invitation={{ id }} />
        </section>
      ))}
      {reviews.length > 0 ? (
        <ul className={styles.reviews}>
          {await Promise.all(
            reviews.map(async (review) => (
              <ReviewItem
                key={review.id}
                review={review}
                view={view}
                editors={review.waiting ? await getSecondEditors(user.id, review.id) : []}
              />
            )),
          )}
        </ul>
      ) : (
        <EmptyState icon="✦" {...empty} />
      )}
    </>
  );
}
