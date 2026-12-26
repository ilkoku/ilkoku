import styles from "@/components/audience/audience.module.css";
import { ActionPanel } from "@/components/audience/ActionPanel";
import { Hero } from "@/components/audience/Hero";
import { LinkGrid } from "@/components/audience/LinkGrid";
import { TopicSection } from "@/components/audience/TopicSection";
import { FirstSteps } from "@/components/for-editors/FirstSteps";
import { JsonLd } from "@/components/seo/JsonLd";
import { audienceStructuredData } from "@/lib/audience";
import { editingSchool } from "@/lib/lessons";
import { pageMetadata } from "@/lib/metadata";
import { siteText } from "@/server/content/texts";

export async function generateMetadata() {
  const { forEditors } = await siteText("forEditors");
  return pageMetadata({
  title: forEditors.seoTitle,
  description: forEditors.seoDescription,
  path: forEditors.path,
  image: { url: forEditors.image.src, alt: forEditors.image.alt },
});
}

const lessonLinks = editingSchool.lessons.map(({ href, title, summary }) => ({ href, title, text: summary }));

export default async function ForEditorsPage() {
  const { firstSteps, forEditors, records, start, topicGroups, training } = await siteText("forEditors");
  return (
    <div className={styles.page}>
      <JsonLd data={audienceStructuredData(forEditors)} />
      <Hero page={forEditors} />
      {topicGroups.map((group) => (
        <TopicSection key={group.id} group={group} />
      ))}
      <ActionPanel panel={records} />
      <ActionPanel panel={start} />
      <LinkGrid {...training} items={lessonLinks} />
      <FirstSteps {...firstSteps} />
    </div>
  );
}
