import night from "@/components/account/night.module.css";
import { InvitationCard } from "@/components/publisher/InvitationCard";
import { InviteForm } from "@/components/publisher/InviteForm";
import { MemberCard } from "@/components/publisher/MemberCard";
import styles from "@/components/publisher/publisher.module.css";
import { SectionHeading } from "@/components/publisher/SectionHeading";
import { WriterHero } from "@/components/writer/WriterHero";
import { publisherPaths, teamPage as page } from "@/content/publisher";
import { customPermissions } from "@/lib/publisher/permissions";
import { requireMember } from "@/server/publisher/access";
import { getTeam } from "@/server/publisher/team";

export const metadata = { title: page.seoTitle };

export default async function TeamPage() {
  const { member } = await requireMember(publisherPaths.team);
  const { members, invitations } = await getTeam(member);
  const { invite } = page;
  const grantable = customPermissions.filter((key) => member.permissions.includes(key));

  return (
    <>
      <WriterHero eyebrow={member.publisher} title={page.title} text={page.text} />

      <section className={styles.section}>
        <SectionHeading title={page.members.title} text={page.members.text}>
          <strong>{members.filter(({ isActive }) => isActive).length} üye</strong>
        </SectionHeading>
        <ul className={styles.list}>
          {members.map((seat) => (
            <MemberCard key={seat.id} member={seat} canManage={invitations !== null} grantable={grantable} />
          ))}
        </ul>
      </section>

      {invitations ? (
        <section className={styles.section}>
          <SectionHeading title={page.invitations.title} text={page.invitations.text}>
            <strong>{invitations.length} davet</strong>
          </SectionHeading>
          {invitations.length > 0 ? (
            <ul className={styles.list}>
              {invitations.map((invitation) => (
                <InvitationCard key={invitation.id} invitation={invitation} />
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>{page.invitations.empty}</p>
          )}
        </section>
      ) : null}

      {invitations ? (
        <section className={styles.card}>
          <p className={night.eyebrow}>{invite.eyebrow}</p>
          <h2>{invite.title}</h2>
          <p>{invite.text}</p>
          <InviteForm grantable={grantable} />
        </section>
      ) : null}
    </>
  );
}
