import { redirect } from "next/navigation";
import { after } from "next/server";

import button from "@/components/account/night.module.css";
import { ReviewPanel } from "@/components/editor/ReviewPanel";
import { reviewPanel } from "@/content/editor";
import type { BookItem } from "@/lib/reading/book";
import { traceOf } from "@/lib/reading/trace";
import { bookPagePath, withReturnPath } from "@/lib/return-path";
import { getVisitor } from "@/server/account/request";
import { getSession } from "@/server/account/session";
import { getSecondEditors } from "@/server/editor/second-editor";
import { isReader } from "@/server/reader/access";
import { recordOpening } from "@/server/reading/access-log";
import { getManuscript, openingOf } from "@/server/reading/book";
import { getMarks } from "@/server/reading/marks";
import type { openBook } from "@/server/reading/open";
import { getProgress } from "@/server/reading/progress";

import { BookReader } from "./BookReader";
import { ChapterComments } from "./ChapterComments";
import { ChapterMenu, ReaderExits, ReadingMenu } from "./ReaderTopbar";
import { ReadingRoom } from "./ReadingRoom";
import styles from "./reader.module.css";
import room from "./room.module.css";

type BookPlaceProps = Awaited<ReturnType<typeof openBook>> & { item: BookItem };

/** Adresteki `sayfa` değerleri; eksi sayılar bölümün sonundan sayılır. */
const requestedPages: Record<string, number> = { "1": 0, "2": 1, "sondan-onceki": -2, son: -1 };

/** Kitabın bir parçası: bölüm ya da özel sayfa, komşularıyla birlikte. */
export async function BookPlace({ user, opened, book, review, returnPath, link, page, item }: BookPlaceProps) {
  if (item.isLocked) redirect(withReturnPath(`/satinal/${book.slug}`, item.path));

  const index = book.items.findIndex(({ id }) => id === item.id);
  const neighbour = async (other: BookItem | undefined) =>
    other ? { path: link(other.path), page: other.isContents ? null : await getManuscript(opened, other) } : null;

  const canTrack = !review && isReader(user) && item.chapter !== null;
  if (canTrack) {
    const session = await getSession();
    if (session) {
      const opening = { userId: user.id, sessionId: session.id, workId: opened.workId, chapterId: item.id };
      const visitor = await getVisitor();
      // Okur bu kaydı beklemez; kayıt tutulamazsa da kitap açılır.
      after(() => recordOpening(opening, visitor));
    }
  }

  const [manuscript, previous, next, progress, marks] = await Promise.all([
    getManuscript(opened, item),
    neighbour(book.items[index - 1]),
    neighbour(book.items[index + 1]),
    canTrack ? getProgress(user.id, opened.workId) : null,
    getMarks(user.id, opened, item),
  ]);
  const isSameChapter = progress?.chapterId === item.id;

  return (
    <ReadingRoom trace={traceOf(book.genre)}>
      <a className={room.skip} href="#bolum-metni">
        Bölüm metnine geç
      </a>
      <BookReader
        key={`${item.id}:${page ?? ""}`}
        slug={book.slug}
        bookTitle={book.title}
        totalPages={book.totalPages}
        manuscript={manuscript}
        previous={previous}
        next={next && { ...next, page: next.page && openingOf(next.page) }}
        bookPath={bookPagePath(book.slug, returnPath)}
        bar={{
          exits: <ReaderExits book={book} returnPath={returnPath} link={link} />,
          chapters: <ChapterMenu book={book} item={item} link={link} />,
          menu: <ReadingMenu book={book} item={item} returnPath={returnPath} link={link} />,
        }}
        intro={<>
            <h1 className="sr-only">
              {book.title}: {item.title}
            </h1>
            {review ? (
              <p className={styles.review}>
                <span>{review.draft ? reviewPanel.top.draft : reviewPanel.top.empty}</span>
                <a className={button.button} href="#inceleme">
                  {review.draft ? reviewPanel.top.resume : reviewPanel.top.start}
                </a>
              </p>
            ) : null}
          </>}
        readerId={user.publicId}
        savedMarks={marks}
        requestedPage={page === undefined ? null : (requestedPages[page] ?? null)}
        tracking={
          canTrack
            ? {
                percent: progress?.progressPercent ?? null,
                position: isSameChapter && !progress.completed ? (progress.lastPosition ?? 0) / 100 : 0,
                isLastChapter: !book.items.slice(index + 1).some(({ chapter }) => chapter !== null),
              }
            : null
        }
      >
        {review ? (
          <ReviewPanel
            key={review.workId}
            review={review}
            title={book.title}
            passportPath={`/kitap/${book.slug}/pasaport`}
            editors={review.stage === "first" ? await getSecondEditors(user.id, review.workId) : []}
          />
        ) : null}
        {review || item.chapter === null ? null : (
          <ChapterComments chapterId={item.id} viewer={user} isAuthor={opened.authorId === user.id} />
        )}
      </BookReader>
    </ReadingRoom>
  );
}
