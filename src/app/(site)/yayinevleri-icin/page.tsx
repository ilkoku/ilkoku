import styles from "@/components/audience/audience.module.css";
import { ActionPanel } from "@/components/audience/ActionPanel";
import { Hero } from "@/components/audience/Hero";
import { LinkGrid } from "@/components/audience/LinkGrid";
import { TopicSection } from "@/components/audience/TopicSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { audienceStructuredData } from "@/lib/audience";
import { pageMetadata } from "@/lib/metadata";
import { siteText } from "@/server/content/texts";

export async function generateMetadata() {
  const { forPublishers } = await siteText("forPublishers");
  return pageMetadata({
  title: forPublishers.seoTitle,
  description: forPublishers.seoDescription,
  path: forPublishers.path,
  image: { url: forPublishers.image.src, alt: forPublishers.image.alt },
});
}

export default async function ForPublishersPage() {
  const { forPublishers, related, start, topicGroups } = await siteText("forPublishers");
  return (
    <div className={styles.page}>
      <JsonLd data={audienceStructuredData(forPublishers)} />
      <Hero page={forPublishers} />
      {topicGroups.map((group) => (
        <TopicSection key={group.id} group={group} />
      ))}
      <ActionPanel panel={start} />
      <LinkGrid {...related} />
    </div>
  );
}
