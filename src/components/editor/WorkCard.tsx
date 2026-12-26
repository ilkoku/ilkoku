import Link from "next/link";

import { AccountForm } from "@/components/account/AccountForm";
import { Field } from "@/components/account/Field";
import { FavoriteButton } from "@/components/reader/FavoriteButton";
import desk from "@/components/writer/desk.module.css";
import { recommendForm, workCard } from "@/content/editor";
import { ratings } from "@/lib/catalog/query";
import type { WordedWork } from "@/lib/editor/types";
import { stateOf } from "@/lib/editor/work-state";
import { withReturnPath } from "@/lib/return-path";
import { recommendAction, toggleFavoriteAction } from "@/server/editor/work-actions";

import { ClaimButton } from "./ClaimButton";
import styles from "./work-card.module.css";

type WorkCardProps = { work: WordedWork; returnPath: string; canClaim: boolean };

/** Editörün favori ya da önerilen eseri: kısa bilgisi ve eserle yapabilecekleri. */
export function WorkCard({ work, returnPath, canClaim }: WorkCardProps) {
  const path = `/kitap/${work.slug}`;

  return (
    <article className={styles.card}>
      <div className={styles.cover} aria-hidden="true">
        <span>✦</span>
        <strong>{work.title}</strong>
        <small>İlkOku</small>
      </div>
      <div className={styles.body}>
        <ul className={styles.badges}>
          <li>{work.genre ?? "Türsüz"}</li>
          <li>{ratings[work.rating].short}</li>
          <li>{stateOf(work).badge}</li>
        </ul>
        <h2>{work.title}</h2>
        <p>{work.author.name}</p>
        <dl>
          <div>
            <dt>Bölüm</dt>
            <dd>{work.chapterCount}</dd>
          </div>
          <div>
            <dt>Kelime</dt>
            <dd>{work.words.toLocaleString("tr-TR")}</dd>
          </div>
          <div>
            <dt>Dil</dt>
            <dd>{work.language.toUpperCase()}</dd>
          </div>
        </dl>
        <div className={styles.actions}>
          <Link className={desk.outline} href={withReturnPath(path, returnPath)}>
            {workCard.open}
          </Link>
          <Link className={desk.outline} href={withReturnPath(`${path}/pasaport`, returnPath)}>
            {workCard.passport}
          </Link>
          <form action={toggleFavoriteAction}>
            <input type="hidden" name="work" value={work.id} />
            <FavoriteButton
              isFavorite={work.isFavorite}
              name={work.title}
              labels={{ add: workCard.add, remove: workCard.remove }}
              className={desk.quiet}
            />
          </form>
        </div>
        {canClaim ? (
          <div className={styles.claim}>
            <ClaimButton workId={work.id} title={work.title} stage="first" />
          </div>
        ) : null}
        <details>
          <summary>{recommendForm.open}</summary>
          <AccountForm action={recommendAction} submit={recommendForm.submit} resetOnSuccess>
            <input type="hidden" name="work" value={work.id} />
            <Field
              label={recommendForm.recipient}
              name="recipient"
              placeholder={recommendForm.placeholder}
              maxLength={320}
              required
            />
          </AccountForm>
        </details>
      </div>
    </article>
  );
}
