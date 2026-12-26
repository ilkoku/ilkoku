import { WorkCard } from "@/components/editor/WorkCard";
import cards from "@/components/editor/work-card.module.css";
import { EmptyState } from "@/components/writer/EmptyState";
import { WriterHero } from "@/components/writer/WriterHero";
import { editorEyebrow, recommendationsPage as page, workCard } from "@/content/editor";
import { requireEditor } from "@/server/editor/access";
import { findClaimable } from "@/server/editor/pool";
import { getRecommendations } from "@/server/editor/works";

export const metadata = { title: page.seoTitle };

export default async function RecommendationsPage() {
  const { user, age } = await requireEditor(page.path);
  const recommendations = await getRecommendations({ id: user.id, ...age });
  const claimable = await findClaimable(user.id, recommendations.map(({ work }) => work));

  return (
    <>
      <WriterHero eyebrow={editorEyebrow} title={page.title} text={page.text} isPlain />
      {recommendations.length > 0 ? (
        <ul className={cards.cards}>
          {recommendations.map(({ id, sender, work }) => (
            <li key={id}>
              <p>{workCard.recommendedBy(sender)}</p>
              <WorkCard work={work} returnPath={page.path} canClaim={claimable.has(work.id)} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon="✦" {...page.empty} />
      )}
    </>
  );
}
