import { profileForm as texts } from "@/content/account";
import type { User } from "@/generated/prisma/client";
import { genreGroups } from "@/lib/writer/genres";
import { updateProfileAction } from "@/server/account/actions";
import { choosesGenres, getProfile } from "@/server/account/profile";

import { AccountForm } from "./AccountForm";
import { Field, TextArea } from "./Field";
import { GenrePicker } from "./GenrePicker";
import overview from "./overview.module.css";
import styles from "./profile.module.css";

const { read, expert, written } = texts.genres;

/** Hesabım'daki kişisel bilgiler ve role göre okunan ya da yazılan türler. */
export async function ProfileSection({ user }: { user: User }) {
  const chosen = user.role === "editor" ? expert : read;
  const { firstName, lastName, website, genres } = await getProfile(user);

  return (
    <section id="kisisel-bilgiler">
      <p className={overview.eyebrow}>{texts.eyebrow}</p>
      <h2>{texts.title}</h2>
      <div className={styles.profile}>
        <AccountForm action={updateProfileAction} submit={texts.submit}>
          <div className={styles.fields}>
            <Field label={texts.firstName} name="firstName" defaultValue={firstName} autoComplete="given-name" required />
            <Field label={texts.lastName} name="lastName" defaultValue={lastName} autoComplete="family-name" required />
            <Field
              label={texts.username.label}
              hint={texts.username.hint}
              name="username"
              defaultValue={user.username ?? ""}
              placeholder={texts.username.placeholder}
              autoComplete="nickname"
              required
            />
            <Field
              label={texts.website.label}
              name="website"
              type="url"
              defaultValue={website}
              placeholder={texts.website.placeholder}
              autoComplete="url"
            />
            <Field
              label={texts.photo.label}
              hint={texts.photo.hint}
              name="avatarUrl"
              type="url"
              defaultValue={user.avatarUrl ?? ""}
              placeholder={texts.photo.placeholder}
            />
          </div>
          <TextArea
            label={texts.bio.label}
            hint={texts.bio.hint}
            name="bio"
            maxLength={600}
            defaultValue={user.bio ?? ""}
            placeholder={texts.bio.placeholder}
          />
          {choosesGenres(user) ? (
            <div id="turler" className={styles.genres}>
              <h3>{chosen.title}</h3>
              <p>{chosen.text}</p>
              <GenrePicker groups={genreGroups} initial={genres} />
            </div>
          ) : null}
          {user.role === "writer" ? (
            <div id="turler" className={styles.genres}>
              <h3>{written.title}</h3>
              <p>{written.text}</p>
              {genres.length > 0 ? (
                <ul className={styles.chosen}>
                  {genres.map((genre) => (
                    <li key={genre}>{genre}</li>
                  ))}
                </ul>
              ) : (
                <p className={styles.empty}>{written.empty}</p>
              )}
            </div>
          ) : null}
        </AccountForm>
      </div>
    </section>
  );
}
