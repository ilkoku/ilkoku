import Link from "next/link";

import night from "@/components/account/night.module.css";
import styles from "@/components/editor/reviews.module.css";
import desk from "@/components/writer/desk.module.css";
import { WriterHero } from "@/components/writer/WriterHero";
import { editorEyebrow, editorProfile as page } from "@/content/editor";
import { accountPath } from "@/lib/account";
import { requireEditor } from "@/server/editor/access";

export const metadata = { title: page.seoTitle };

export default async function EditorProfilePage() {
  const { user } = await requireEditor("/editor/profil");

  return (
    <>
      <WriterHero eyebrow={editorEyebrow} title={page.title} text={page.text} isPlain />
      <section className={styles.profile}>
        <span aria-hidden="true">{user.fullName.charAt(0)}</span>
        <div>
          <p className={night.eyebrow}>{page.verified}</p>
          <h2>{user.fullName}</h2>
          <p>{page.tools}</p>
        </div>
        <Link className={desk.outline} href={accountPath}>
          {page.account}
        </Link>
      </section>
    </>
  );
}
