import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/layout/AppShell";
import { workspaceContent } from "@/content";
import { getCurrentProfile } from "@/features/auth/profile";
import { WorksWorkspace } from "@/features/works/components/WorksWorkspace";
import { getLatestPublishedBookSnapshot } from "@/features/works/publication-snapshots";
import { getAuthorWorkspaceWorks } from "@/features/works/queries";

export const metadata: Metadata = {
  title: workspaceContent.metadataTitle,
  description: workspaceContent.metadataDescription,
};

export const dynamic = "force-dynamic";

export default async function WorksPage() {
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/giris?sonraki=/eserlerim");
  }

  if (profile.role !== "writer") {
    redirect("/erisim-reddedildi?kaynak=writer");
  }

  const workspaceWorks = await getAuthorWorkspaceWorks(profile.id);
  const works = await Promise.all(
    workspaceWorks.map(async (work) => ({
      ...work,
      publishedPageCount:
        (await getLatestPublishedBookSnapshot(work.id))?.totalPages ?? null,
    })),
  );

  return (
    <AppShell profile={profile}>
      <WorksWorkspace works={works} />
    </AppShell>
  );
}