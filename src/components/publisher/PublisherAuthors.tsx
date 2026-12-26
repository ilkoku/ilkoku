import { AuthorCard } from "@/components/reader/AuthorCard";
import cards from "@/components/reader/author-card.module.css";
import { interestLabels } from "@/content/publisher";
import { kindsOf } from "@/lib/publisher/interests";
import type { PublisherAuthor } from "@/lib/publisher/types";
import { hasPermission, type Member } from "@/server/publisher/access";
import { getShareOptions } from "@/server/publisher/sharing";

import { InterestButton } from "./InterestButton";
import styles from "./publisher.module.css";
import { ShareDialog } from "./ShareDialog";

type PublisherAuthorsProps = { member: Member; authors: PublisherAuthor[]; returnPath: string };

export async function PublisherAuthors({ member, authors, returnPath }: PublisherAuthorsProps) {
  const kinds = kindsOf("author").filter((kind) => hasPermission(member, interestLabels[kind].permission));
  const share = await getShareOptions(member);

  return (
    <div className={cards.grid}>
      {authors.map((author) => (
        <AuthorCard
          key={author.id}
          author={author}
          returnPath={returnPath}
          actions={
            <div className={styles.actions}>
              {kinds.map((kind) => (
                <InterestButton
                  key={kind}
                  kind={kind}
                  targetId={author.accountId}
                  name={author.name}
                  isActive={author.interests.includes(kind)}
                />
              ))}
              {share ? <ShareDialog kind="author" id={author.accountId} name={author.name} {...share} /> : null}
            </div>
          }
        />
      ))}
    </div>
  );
}
