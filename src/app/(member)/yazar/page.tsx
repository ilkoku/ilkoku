import Link from "next/link";

import night from "@/components/account/night.module.css";
import styles from "@/components/writer/desk.module.css";
import { ContinueWriting } from "@/components/writer/home/ContinueWriting";
import home from "@/components/writer/home/home.module.css";
import { StatLine } from "@/components/writer/StatLine";
import { WorkCover } from "@/components/writer/WorkCover";
import { WorkLinks } from "@/components/writer/WorkLinks";
import { WriterHero } from "@/components/writer/WriterHero";
import { professionalReview } from "@/content/feedback";
import { dailyGoal, greetingAt, streakMessage, workStatus, writerHome as page } from "@/content/writer";
import { ratings } from "@/lib/catalog/query";
import { dateTime } from "@/lib/format";
import { isArchived, isUnread, reviewTexts } from "@/lib/writer/feedback";
import { requireWriter } from "@/server/writer/access";
import { countWritingDays, getMotivation, getWordsToday } from "@/server/writer/days";
import { getFeedback } from "@/server/writer/feedback";
import { getWriterWorks, isActive } from "@/server/writer/works";

export const metadata = { title: page.seoTitle };

const latestFeedback = 3;
const count = (value: number) => value.toLocaleString("tr-TR");

const istanbulHour = () =>
  Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", hour: "2-digit" }).format(new Date()));

export default async function WriterHomePage() {
  const { id, fullName } = await requireWriter("/yazar");
  const [allWorks, wordsToday, days, allFeedback] = await Promise.all([
    getWriterWorks(id),
    getWordsToday(id),
    countWritingDays(id),
    getFeedback(id),
  ]);
  const motivation = await getMotivation(days);
  const works = allWorks.filter(isActive);
  const latest = works.at(0);
  const feedback = allFeedback.filter((entry) => !isArchived(entry));
  const published = works.filter(({ status }) => status === "published").length;
  const metrics = [
    {
      label: page.metrics.words,
      value: works.reduce((total, { words }) => total + words, 0),
      note: `${works.length} eser`,
    },
    {
      label: page.metrics.chapters,
      value: works.reduce((total, { chapterCount }) => total + chapterCount, 0),
      note: `${works.length} aktif eser`,
    },
    { label: page.metrics.published, value: published, note: "Herkese açık eserler" },
  ];

  return (
    <>
      <WriterHero eyebrow={page.eyebrow} title={`${greetingAt(istanbulHour())}, ${fullName.split(" ")[0]} 👋`}>
        <Link className={styles.primary} href="/yazar/yeni-eser">
          Yeni Eser
        </Link>
      </WriterHero>

      <ContinueWriting writerId={id} work={latest} />

      <div className={home.today}>
        <section>
          <h2>{page.goal}</h2>
          <div className={home.goal}>
            <strong>
              {count(wordsToday)} / {count(dailyGoal)} Kelime
            </strong>
            <span>%{Math.min(100, Math.floor((wordsToday / dailyGoal) * 100))}</span>
          </div>
          <progress max={dailyGoal} value={Math.min(wordsToday, dailyGoal)} aria-label={page.goal} />
        </section>
        <section>
          <h2>{page.streak}</h2>
          <strong>🔥 {days} Gün</strong>
          <p>{streakMessage(days)}</p>
        </section>
        <section>
          <h2>{page.motivation}</h2>
          <blockquote>“{motivation}”</blockquote>
        </section>
      </div>

      <div className={home.columns}>
        <section className={home.section}>
          <header>
            <div>
              <p className={night.eyebrow}>{page.library.eyebrow}</p>
              <h2>{page.library.title}</h2>
            </div>
            <span>{works.length} eser</span>
          </header>
          {works.length > 0 ? (
            <div className={home.works}>
              {works.map((work) => (
                <article key={work.id}>
                  <WorkCover work={work} />
                  <div>
                    <h3>{work.title}</h3>
                    <p className={night.eyebrow}>
                      {[work.genre, ratings[work.rating].short].filter(Boolean).join(" · ")}
                    </p>
                    <p>{workStatus[work.status]}</p>
                    <WorkLinks work={work} />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className={styles.empty}>{page.noWork.text}</p>
          )}
        </section>

        <section className={home.section}>
          <header>
            <div>
              <p className={night.eyebrow}>{page.feedback.eyebrow}</p>
              <h2>{page.feedback.title}</h2>
            </div>
            <span>{feedback.filter(isUnread).length} okunmamış</span>
          </header>
          {feedback.length > 0 ? (
            <ul className={home.feedback}>
              {feedback.slice(0, latestFeedback).map((entry) => (
                <li key={entry.id} data-unread={isUnread(entry)}>
                  <strong>{entry.isProfessional ? reviewTexts(entry).summary : entry.reports[0].title}</strong>
                  <span>
                    {entry.isProfessional ? professionalReview.sender : entry.reports[0].editor} · {entry.work.title} ·{" "}
                    {dateTime(entry.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>{page.feedback.empty}</p>
          )}
          <Link className={styles.outline} href="/geri-bildirimler">
            Tümünü Gör
          </Link>
        </section>
      </div>

      <StatLine stats={metrics} isRuled />
    </>
  );
}
