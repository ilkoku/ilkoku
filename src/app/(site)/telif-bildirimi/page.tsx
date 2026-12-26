import shared from "@/components/audience/audience.module.css";
import { ActionPanel } from "@/components/audience/ActionPanel";
import { Hero } from "@/components/audience/Hero";
import { LinkGrid } from "@/components/audience/LinkGrid";
import { TopicSection } from "@/components/audience/TopicSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { audienceStructuredData } from "@/lib/audience";
import { pageMetadata } from "@/lib/metadata";
import { siteText } from "@/server/content/texts";

export async function generateMetadata() {
  const { copyrightNotice } = await siteText("copyrightNotice");
  return pageMetadata({
  title: copyrightNotice.seoTitle,
  description: copyrightNotice.seoDescription,
  path: copyrightNotice.path,
  image: { url: copyrightNotice.image.src, alt: copyrightNotice.image.alt },
});
}

export default async function CopyrightNoticePage() {
  const { copyrightNotice, related, submit, topicGroups } = await siteText("copyrightNotice");
  return (
    <div className={shared.page}>
      <JsonLd data={audienceStructuredData(copyrightNotice)} />
      <Hero page={copyrightNotice} />
      {topicGroups.map((group) => <TopicSection key={group.id} group={group} />)}
      <ActionPanel panel={submit} placement="last" />
      <LinkGrid {...related} />
    </div>
  );
}
