import styles from "@/components/audience/audience.module.css";
import { ActionPanel } from "@/components/audience/ActionPanel";
import { Hero } from "@/components/audience/Hero";
import { TopicSection } from "@/components/audience/TopicSection";
import { GuideDirectory } from "@/components/for-writers/GuideDirectory";
import { WriterFirsts } from "@/components/for-writers/WriterFirsts";
import { JsonLd } from "@/components/seo/JsonLd";
import { audienceStructuredData } from "@/lib/audience";
import { pageMetadata } from "@/lib/metadata";
import { siteText } from "@/server/content/texts";

export async function generateMetadata() {
  const { forWriters } = await siteText("forWriters");
  return pageMetadata({
  title: forWriters.seoTitle,
  description: forWriters.seoDescription,
  path: forWriters.path,
  image: { url: forWriters.image.src, alt: forWriters.image.alt },
});
}

export default async function ForWritersPage() {
  const { forWriters, start, topicGroups } = await siteText("forWriters");
  return (
    <div className={styles.page}>
      <JsonLd data={audienceStructuredData(forWriters)} />
      <Hero page={forWriters} />
      <WriterFirsts />
      {topicGroups.map((group) => (
        <TopicSection key={group.id} group={group} />
      ))}
      <ActionPanel panel={start} />
      <GuideDirectory />
    </div>
  );
}
