import { RequestCard } from "@/components/editor/RequestCard";
import styles from "@/components/editor/reviews.module.css";
import desk from "@/components/writer/desk.module.css";
import { WriterHero } from "@/components/writer/WriterHero";
import { editorEyebrow, publisherRequestsPage as page } from "@/content/editor";
import { requireEditor } from "@/server/editor/access";
import { getPublisherRequests } from "@/server/editor/publisher-requests";

export const metadata = { title: page.seoTitle };

export default async function PublisherRequestsPage() {
  const { user } = await requireEditor(page.path);
  const requests = await getPublisherRequests(user.id);

  return (
    <>
      <WriterHero eyebrow={editorEyebrow} title={page.title} text={page.text} isPlain />
      {(["active", "open", "completed"] as const).map((group) => {
        const { title, text, empty } = page.sections[group];
        return (
          <section key={group} className={styles.section} aria-labelledby={`talep-${group}`}>
            <header>
              <h2 id={`talep-${group}`}>
                {title} ({requests[group].length})
              </h2>
              <p>{text}</p>
            </header>
            {requests[group].length > 0 ? (
              <ul className={styles.requests}>
                {requests[group].map((request) => (
                  <RequestCard key={request.id} request={request} />
                ))}
              </ul>
            ) : (
              <p className={desk.empty}>{empty}</p>
            )}
          </section>
        );
      })}
    </>
  );
}
