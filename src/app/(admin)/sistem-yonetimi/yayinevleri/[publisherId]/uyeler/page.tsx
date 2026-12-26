import Link from "next/link";
import { notFound } from "next/navigation";

import styles from "@/components/admin/admin.module.css";
import { DataTable } from "@/components/admin/DataTable";
import { PageHeading } from "@/components/admin/PageHeading";
import { Facts, Panel } from "@/components/admin/Panel";
import { invitationColumns, memberColumns } from "@/components/admin/TeamLists";
import { teamPage as page } from "@/content/admin/applications";
import { adminPaths } from "@/content/admin/navigation";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { getPublisherTeam } from "@/server/admin/publishers";

export const metadata = { title: page.seoTitle };

export default async function PublisherTeamPage({ params }: { params: Promise<{ publisherId: string }> }) {
  const { publisherId } = await params;
  const path = `${adminPaths.publishers}/${publisherId}`;
  await requireAdmin(`${path}/uyeler`);
  const publisher = await getPublisherTeam(publisherId);
  if (!publisher) notFound();
  const { companyName, publicId, active, verified, archivedAt, members, invitations } = publisher;

  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={page.title(companyName)} text={page.text(publicId)}>
        <Link href={path}>{page.back}</Link>
      </PageHeading>
      <section className={styles.notice}>
        <strong>{page.notice.title}</strong>
        <p>{page.notice.text}</p>
      </section>
      <div className={styles.columns}>
        <Panel title={page.state}>
          <Facts
            items={[
              { label: "Durum", value: active ? "Aktif" : "Pasif" },
              { label: "Doğrulama", value: verified ? "Doğrulandı" : "Doğrulanmadı" },
              { label: "Arşiv", value: archivedAt ? shortDateTime(archivedAt) : null },
            ]}
          />
        </Panel>
        <Panel title={page.summary}>
          <Facts
            items={[
              { label: "Toplam üye", value: members.length },
              { label: "Etkin üye", value: members.filter((member) => member.active).length },
              { label: "Toplam davet", value: invitations.length },
              { label: "Bekleyen davet", value: invitations.filter(({ status }) => status === "pending").length },
            ]}
          />
        </Panel>
      </div>
      <Panel eyebrow={page.members.eyebrow} title={page.members.title} count={`${members.length} üye`}>
        <DataTable label={page.members.title} columns={memberColumns} rows={members} empty={page.members.empty} />
      </Panel>
      <Panel eyebrow={page.invitations.eyebrow} title={page.invitations.title} count={`${invitations.length} davet`}>
        <DataTable
          label={page.invitations.title}
          columns={invitationColumns}
          rows={invitations}
          empty={page.invitations.empty}
        />
      </Panel>
    </>
  );
}
