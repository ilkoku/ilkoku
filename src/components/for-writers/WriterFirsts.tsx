import audience from "@/components/audience/audience.module.css";
import { SectionHeading } from "@/components/audience/SectionHeading";
import { OpenYear } from "@/components/ui/OpenYear";
import { siteText } from "@/server/content/texts";

import styles from "./writer-firsts.module.css";

/** Edebiyat tarihinin ilkleri: kapaklar bilgisayarda ikili dizilir, telefonda yana kayar. */
export async function WriterFirsts() {
  const { writerFirsts } = await siteText("forWriters");
  const { now } = writerFirsts;

  return (
    <section className={styles.firsts} id="yazar-ilkleri">
      <div className={audience.container}>
        <SectionHeading eyebrow={writerFirsts.eyebrow} title={writerFirsts.title} text={writerFirsts.text} />
        <ol className={styles.firstsList}>
          {writerFirsts.writers.map((writer) => (
            <li key={writer.name}>
              <div className={styles.cover} style={{ backgroundImage: `url("${writer.cover}")` }} />
              <div className={styles.story}>
                <p className={styles.period}>{writer.period}</p>
                <h3>{writer.name}</h3>
                <p className={styles.first}>{writer.first}</p>
                <p className={styles.storyText}>{writer.body}</p>
                <div className={styles.takeaway}>
                  <p>Yazara kalan fikir</p>
                  <strong>{writer.takeaway}</strong>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className={styles.now}>
          <div>
            <p className={audience.eyebrow}><OpenYear text={now.eyebrow} /></p>
            <h3>{now.title}</h3>
            <p>{now.text}</p>
          </div>
          <a className={audience.primary} href="#yazar-yolculugu">İlkOku&apos;daki yazar yolculuğunu gör</a>
        </div>
      </div>
    </section>
  );
}
