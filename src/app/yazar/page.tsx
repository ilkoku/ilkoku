import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { dashboardContent } from "@/content";
import { AppShell } from "@/components/layout/AppShell";
import { WriterDashboard } from "@/features/dashboard/components/WriterDashboard";
import "@/features/dashboard/dashboard.css";
import { getCurrentProfile } from "@/features/auth/profile";
import { getAuthorWorks } from "@/features/works/queries";
import { getDashboardFeedback } from "@/features/feedback/queries/feedback.queries";
import { getWriterDailyWordsForWorks } from "@/features/dashboard/daily-words";
import { getWriterEngagementPreview } from "@/lib/writer-engagement";

export const metadata: Metadata = {
  title: dashboardContent.metadataTitle,
  description: dashboardContent.metadataDescription,
};

export const dynamic = "force-dynamic";

export default async function WriterPage() {
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/giris?sonraki=/yazar");
  }

  if (profile.role !== "writer") {
    redirect("/erisim-reddedildi?kaynak=writer");
  }

  const [works, feedback, engagement] = await Promise.all([
    getAuthorWorks(profile.id),
    getDashboardFeedback(profile.id),
    getWriterEngagementPreview(profile.id),
  ]);

  const wordsWrittenToday = await getWriterDailyWordsForWorks(
    profile.id,
    works,
  );

  return (
    <AppShell profile={profile}>
      <WriterDashboard
        engagement={engagement}
        feedback={feedback}
        fullName={profile.fullName}
        wordsWrittenToday={wordsWrittenToday}
        works={works}
      />
    </AppShell>
  );
}
