import { FeedbackDesk } from "@/components/writer/feedback/FeedbackDesk";
import { RunningReviews } from "@/components/writer/feedback/RunningReviews";
import { WriterHero } from "@/components/writer/WriterHero";
import { feedbackPage as page } from "@/content/feedback";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { requireWriter } from "@/server/writer/access";
import { getFeedback, getReviewProgress } from "@/server/writer/feedback";

export const metadata = { title: page.seoTitle };

export default async function FeedbackPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { id } = await requireWriter("/geri-bildirimler");
  const [entries, reviews, { eser }] = [await getFeedback(id), await getReviewProgress(id), await searchParams];
  const workId = textParam(eser);

  return (
    <>
      <WriterHero eyebrow={page.eyebrow} title={page.title} text={page.text} />
      {reviews.length > 0 ? <RunningReviews reviews={reviews} /> : null}
      <FeedbackDesk entries={entries} initial={entries.find((entry) => entry.isProfessional && entry.work.id === workId)} />
    </>
  );
}
