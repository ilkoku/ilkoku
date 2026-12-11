import { Card } from "@/components/ui/Card";
import { dashboardContent } from "@/content";
import { DashboardFeedback } from "@/features/feedback/components/DashboardFeedback";
import type { DashboardFeedbackItem } from "@/features/feedback/types";
import type { WorkWithChapterSummary } from "@/features/works/types";
import { NewWorkFlow } from "@/features/writer/components/NewWorkFlow";
import type { WriterEngagementView } from "@/lib/writer-engagement";
import { workContentRatingDetails } from "@/lib/work-content-classification";

import { BookCard } from "./BookCard";
import { MetricCard } from "./MetricCard";
import { ProgressBar } from "./ProgressBar";
import { WriterActiveDayTracker } from "./WriterActiveDayTracker";

interface WriterDashboardProps {
  engagement: WriterEngagementView;
  feedback: {
    items: DashboardFeedbackItem[];
    unreadCount: number;
  };
  fullName: string;
  wordsWrittenToday: number;
  works: WorkWithChapterSummary[];
}

function istanbulHour(date = new Date()) {
  const hour = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    hourCycle: "h23",
    timeZone: "Europe/Istanbul",
  }).format(date);

  return Number.parseInt(hour, 10);
}

function greetingFor(fullName: string) {
  const hour = istanbulHour();
  const { greetings } = dashboardContent;
  const salutation =
    hour >= 5 && hour < 11
      ? greetings.morning
      : hour >= 11 && hour < 17
        ? greetings.day
        : hour >= 17 && hour < 22
          ? greetings.evening
          : greetings.night;
  const firstName = fullName.trim().split(/\s+/u)[0];

  return firstName ? `${salutation}, ${firstName}` : salutation;
}

function formatDate(value: string | Date) {
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function WriterDashboard({
  engagement,
  feedback,
  fullName,
  wordsWrittenToday,
  works,
}: WriterDashboardProps) {
  const latestWork = works[0] ?? null;

  const totalWords = works.reduce(
    (total, work) => total + work.totalWords,
    0,
  );

  const chapterCount = works.reduce(
    (total, work) => total + work.chapterCount,
    0,
  );

  // Eserlerim ile aynı tanım: arşivlenmemiş her eser aktiftir.
  const activeWorkCount = works.filter(
    (work) => work.status !== "archived",
  ).length;

  const publishedWorkCount = works.filter(
    (work) => work.status === "published",
  ).length;

  const writingGoal = {
    current: Math.min(
      wordsWrittenToday,
      dashboardContent.dailyGoalTarget,
    ),
    target: dashboardContent.dailyGoalTarget,
  };

  const writingGoalPercentage =
    writingGoal.target > 0
      ? Math.round(
          (writingGoal.current / writingGoal.target) * 100,
        )
      : 0;

  const metrics = [
    {
      id: "words",
      label: "Toplam Yazılan Kelime",
      value: totalWords.toLocaleString("tr-TR"),
      detail: `${works.length} ${dashboardContent.workSuffix}`,
    },
    {
      id: "chapters",
      label: "Toplam Bölüm",
      value: chapterCount.toLocaleString("tr-TR"),
      detail: `${activeWorkCount} aktif eser`,
    },
    {
      id: "published",
      label: "Yayımlanan Eser",
      value: publishedWorkCount.toLocaleString("tr-TR"),
      detail: "Herkese açık eserler",
    },
  ];

  return (
    <div className="dashboard">
      <WriterActiveDayTracker activeDayCount={engagement.activeDayCount} />

      <div className="dashboard__main">
        <header className="dashboard-hero">
          <div className="dashboard-hero__heading">
            <div>
              <p className="dashboard-hero__eyebrow">
                {dashboardContent.eyebrow}
              </p>

              <h1>
                {greetingFor(fullName)}{" "}
                <span aria-hidden="true">👋</span>
              </h1>
            </div>

            <NewWorkFlow />
          </div>

          <div className="daily-goal">
            <div className="daily-goal__header">
              <div>
                <p>{dashboardContent.dailyGoal}</p>

                <strong>
                  {writingGoal.current} / {writingGoal.target}{" "}
                  {dashboardContent.wordUnit}
                </strong>
              </div>

              <span>%{writingGoalPercentage}</span>
            </div>

            <ProgressBar
              value={writingGoal.current}
              max={writingGoal.target}
              label={dashboardContent.dailyGoalLabel}
            />
          </div>
        </header>

        {latestWork ? (
          <section aria-labelledby="latest-work-title">
            <h2
              className="section-title"
              id="latest-work-title"
            >
              {dashboardContent.latestWorkTitle}
            </h2>

            <Card
              className="latest-work"
              variant="hover"
            >
              <div
                className="latest-work__cover"
                aria-hidden="true"
              >
                <span>✦</span>
                <strong>{latestWork.title}</strong>
                <small>
                  {dashboardContent.originalNovel}
                </small>
              </div>

              <div className="latest-work__content">
                <p>
                  {latestWork.genre ?? "Tür belirtilmedi"} ·{" "}
                  {workContentRatingDetails[latestWork.contentRating].shortLabel}
                </p>

                <h3>{latestWork.title}</h3>

                <span>
                  {latestWork.latestChapter?.title ??
                    "İlk bölüm bekleniyor"}
                </span>

                <dl>
                  <div>
                    <dt>{dashboardContent.lastEdited}</dt>
                    <dd>
                      {formatDate(latestWork.updatedAt)}
                    </dd>
                  </div>

                  <div>
                    <dt>{dashboardContent.progress}</dt>
                    <dd>
                      {latestWork.totalWords.toLocaleString(
                        "tr-TR",
                      )}{" "}
                      {dashboardContent.wordSuffix}
                    </dd>
                  </div>
                </dl>

                <NewWorkFlow
                  initialWork={latestWork}
                  triggerLabel={dashboardContent.continue}
                />
              </div>
            </Card>
          </section>
        ) : (
          <Card className="dashboard-empty">
            <h2>{dashboardContent.emptyWorksTitle}</h2>
            <p>
              {dashboardContent.emptyWorksDescription}
            </p>
          </Card>
        )}

        <section
          className="metrics"
          aria-label={dashboardContent.writingSummary}
        >
          {metrics.map((metric) => (
            <MetricCard
              key={metric.id}
              {...metric}
            />
          ))}
        </section>

        <DashboardFeedback
          items={feedback.items}
          unreadCount={feedback.unreadCount}
        />

        <section
          className="dashboard-section"
          aria-labelledby="books-title"
        >
          <div className="section-heading">
            <div>
              <p>{dashboardContent.library}</p>
              <h2 id="books-title">
                {dashboardContent.myWorks}
              </h2>
            </div>

            <span>
              {works.length} {dashboardContent.workSuffix}
            </span>
          </div>

          {works.length > 0 ? (
            <div className="books-grid">
              {works.map((work, index) => (
                <BookCard
                  key={work.id}
                  coverVariant={
                    (["one", "two", "three"] as const)[
                      index % 3
                    ]
                  }
                  work={work}
                />
              ))}
            </div>
          ) : (
            <p className="dashboard-empty-copy">
              {dashboardContent.emptyWorksDescription}
            </p>
          )}
        </section>
      </div>

      <aside
        className="dashboard__aside"
        aria-label={dashboardContent.dailySummary}
      >
        <Card className="motivation-card">
          <p>{dashboardContent.motivationTitle}</p>

          <blockquote>
            “{engagement.motivation}”
          </blockquote>

          <span aria-hidden="true">✦</span>
        </Card>

        <Card className="streak-card">
          <p>{dashboardContent.streakTitle}</p>

          <strong>
            <span aria-hidden="true">🔥</span>{" "}
            {engagement.activeDayCount} Gün
          </strong>

          <span>
            {engagement.activeDayMessage}
          </span>
        </Card>
      </aside>
    </div>
  );
}
