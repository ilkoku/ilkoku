import night from "@/components/account/night.module.css";
import { ColorEditor } from "@/components/writer/colors/ColorEditor";
import styles from "@/components/writer/colors/colors.module.css";
import { colorsPage as page } from "@/content/colors";
import { requireWriter } from "@/server/writer/access";

export const metadata = { title: page.seoTitle };

export default async function ColorsPage() {
  await requireWriter("/sayfa-renkleri");
  return (
    <>
      <header className={styles.intro}>
        <p className={night.eyebrow}>{page.eyebrow}</p>
        <h1>{page.title}</h1>
        <p>{page.text}</p>
      </header>
      <ColorEditor />
    </>
  );
}
