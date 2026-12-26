import { emailPreferences, preferencesForm as texts, type EmailPreference } from "@/content/account";
import { updatePreferencesAction } from "@/server/account/actions";
import { getEmailPreferences } from "@/server/account/preferences";

import { AccountForm } from "./AccountForm";
import overview from "./overview.module.css";
import styles from "./profile.module.css";

const names = Object.keys(emailPreferences) as EmailPreference[];

/** Hesabım'daki e-posta tercihleri; güvenlik e-postaları kapatılamaz. */
export async function PreferencesSection({ userId }: { userId: string }) {
  const preferences = await getEmailPreferences(userId);

  return (
    <section id="bildirim-tercihleri">
      <p className={overview.eyebrow}>{texts.eyebrow}</p>
      <h2>{texts.title}</h2>
      <div className={styles.profile}>
        <AccountForm action={updatePreferencesAction} submit={texts.submit}>
          <div className={styles.preferences}>
            <p>
              <strong>{texts.required.label}</strong>
              <small>{texts.required.hint}</small>
              <span>{texts.required.state}</span>
            </p>
            {names.map((name) => (
              <label key={name}>
                <strong>{emailPreferences[name].label}</strong>
                <small>{emailPreferences[name].hint}</small>
                <input type="checkbox" name={name} defaultChecked={preferences[name]} />
              </label>
            ))}
          </div>
          <p className={styles.note}>{texts.note}</p>
        </AccountForm>
      </div>
    </section>
  );
}
