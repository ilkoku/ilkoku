import Link from "next/link";

import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { passportPage, publisherPaths, sharedPage as page } from "@/content/publisher";
import { dateTime } from "@/lib/format";
import type { SharedItem } from "@/lib/publisher/types";
import { withReturnPath } from "@/lib/return-path";
import { markShareReadAction } from "@/server/publisher/actions";

import styles from "./publisher.module.css";

export function SharedCard({ item, canOpenPassport }: { item: SharedItem; canOpenPassport: boolean }) {
  const { id, kind, title, href, sender, note, sharedAt, readAt, workId } = item;

  return (
    <li className={styles.shared} data-unread={!readAt}>
      <header>
        <div>
          <span className={styles.badge} data-tone="violet">
            {page.kinds[kind]}
          </span>
          <h3>{title}</h3>
        </div>
        <small>
          {sender} · <time dateTime={sharedAt}>{dateTime(sharedAt)}</time>
        </small>
      </header>
      <blockquote>{note}</blockquote>
      <footer>
        <div className={styles.buttons}>
          <Link className={desk.primary} href={kind === "work" ? withReturnPath(href, publisherPaths.shared) : href}>
            {kind === "work" ? page.openWork : page.openAuthor}
          </Link>
          {workId && canOpenPassport ? (
            <Link className={desk.outline} href={`${publisherPaths.works}/${workId}/pasaport`}>
              {passportPage.name}
            </Link>
          ) : null}
        </div>
        {readAt ? (
          <small>
            {page.read} · {dateTime(readAt)}
          </small>
        ) : (
          <ActionButton label={page.markRead} className={desk.outline} action={markShareReadAction.bind(null, id)} />
        )}
      </footer>
    </li>
  );
}
