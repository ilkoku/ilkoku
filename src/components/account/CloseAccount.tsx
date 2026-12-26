import { closeAccount as texts } from "@/content/account";
import type { User } from "@/generated/prisma/client";
import { closeAccountAction } from "@/server/account/actions";
import { getCloseObstacle } from "@/server/account/close";

import { AccountForm } from "./AccountForm";
import styles from "./close-account.module.css";
import { PasswordField } from "./Field";
import overview from "./overview.module.css";

/** Hesabım'ın son bölümü. Yarım kalacak bir iş varsa form yerine nedeni yazar. */
export async function CloseAccount({ user }: { user: Pick<User, "id" | "role"> }) {
  const obstacle = await getCloseObstacle(user.id);

  return (
    <section id={texts.id}>
      <p className={overview.eyebrow}>{texts.eyebrow}</p>
      <h2>{texts.title}</h2>
      <p>{texts.text}</p>
      <ul className={styles.effects}>
        {user.role === "writer" ? <li>{texts.effects.writer}</li> : null}
        <li>{texts.effects.all}</li>
        <li>{texts.effects.records}</li>
      </ul>
      {obstacle ? (
        <p role="status">{obstacle}</p>
      ) : (
        <details className={styles.confirm}>
          <summary>{texts.open}</summary>
          <AccountForm action={closeAccountAction} submit={texts.submit}>
            <PasswordField label={texts.password} name="close-password" autoComplete="current-password" placeholder="Şu anki şifren" />
            <label className={styles.check}>
              <input type="checkbox" name="confirmed" required />
              {texts.confirm}
            </label>
          </AccountForm>
        </details>
      )}
    </section>
  );
}
