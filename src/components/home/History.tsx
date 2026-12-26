import Image from "next/image";
import { Fragment } from "react";

import { OpenYear } from "@/components/ui/OpenYear";
import { siteText } from "@/server/content/texts";

import styles from "./home.module.css";

/** Satırların arasına yalnız satır sonu koyar. */
const lines = (texts: readonly string[]) =>
  texts.map((text, index) => (
    <Fragment key={text}>
      {index > 0 ? <br /> : null}
      {text}
    </Fragment>
  ));

export async function History() {
  const { history } = await siteText("home");
  const { eras, now } = history;

  return (
    <section className={styles.history} id="hikayenin-yolculugu">
      <div className={styles.shell}>
        <header className={styles.heading}>
          <p className={styles.eyebrow}>{history.eyebrow}</p>
          <h2 className={styles.title}>{history.title}</h2>
          <p>{lines(history.text)}</p>
        </header>

        <div className={styles.eras}>
          {eras.map((era) => (
            <article key={era.title} className={styles.era}>
              <Image
                src={era.image}
                alt={era.alt}
                width={1200}
                height={960}
                sizes="(max-width: 700px) 80vw, (max-width: 1080px) 50vw, 25vw"
              />
              <div>
                <p className={styles.eraPeriod}>{era.period}</p>
                <h3>{era.title}</h3>
                <p className={styles.eraLead}>{era.lead}</p>
                <p>{era.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className={styles.now}>
        <div className={styles.nowScene}>
          <Image
            src={now.image.src}
            alt={now.image.alt}
            fill
            sizes="(max-width: 900px) 100vw, 50vw"
          />
        </div>
        <div className={styles.nowStory}>
          <p className={styles.nowEyebrow}><OpenYear text={now.eyebrow} /></p>
          <h3>{lines(now.title)}</h3>
          <ol>
            {now.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className={styles.nowQuestion}>{now.question}</p>
          <p className={styles.nowClosing}>
            {now.closing} <b>İlkOku.</b>
          </p>
        </div>
      </div>
    </section>
  );
}
