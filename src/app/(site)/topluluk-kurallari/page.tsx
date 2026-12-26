import shared from "@/components/audience/audience.module.css";
import { ActionPanel } from "@/components/audience/ActionPanel";
import { Hero } from "@/components/audience/Hero";
import { LinkGrid } from "@/components/audience/LinkGrid";
import { RoleIcon } from "@/components/audience/RoleIcon";
import { TopicSection } from "@/components/audience/TopicSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { SplitNote } from "@/components/trust/SplitNote";
import styles from "@/components/trust/trust.module.css";
import { audienceStructuredData } from "@/lib/audience";
import { pageMetadata } from "@/lib/metadata";
import { siteText } from "@/server/content/texts";

export async function generateMetadata() {
  const { communityRules } = await siteText("communityRules");
  return pageMetadata({
  title: communityRules.seoTitle,
  description: communityRules.seoDescription,
  path: communityRules.path,
  image: { url: communityRules.image.src, alt: communityRules.image.alt },
});
}

export default async function CommunityRulesPage() {
  const { appeal, communityRules, related, report, topicGroups } = await siteText("communityRules");
  return (
    <div className={shared.page}>
      <JsonLd data={audienceStructuredData(communityRules)} />
      <Hero page={communityRules} />
      {topicGroups.map((group) => <TopicSection key={group.id} group={group} />)}
      <ActionPanel panel={report} placement="last" />
      <SplitNote label={appeal.label} title={appeal.title} body={appeal.body} last>
        <p className={styles.emblem}>
          <RoleIcon role={appeal.role} size={64} />
          {appeal.note}
        </p>
      </SplitNote>
      <LinkGrid {...related} />
    </div>
  );
}
