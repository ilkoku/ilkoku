import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";

import type { AudiencePage } from "@/lib/audience";

import styles from "./audience.module.css";
import { RoleIcon } from "./RoleIcon";

const dateFormat = new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "UTC" });

/** Satırlar ayrı verilmemişse başlık ikiye bölünür: son sözcük alta iner. */
function titleLines({ title, titleLines }: AudiencePage) {
  const lastSpace = title.lastIndexOf(" ");
  return titleLines ?? [title.slice(0, lastSpace), title.slice(lastSpace + 1)];
}

/** Açılış, hızlı menü ve sayfanın sözü. */
export function Hero({ page }: { page: AudiencePage }) {
  const { image, primary, promise, secondary } = page;

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.heroEyebrow}>{page.eyebrow}</p>
          <h1>
            {titleLines(page).map((line) => <Fragment key={line}><span>{line}</span> </Fragment>)}
          </h1>
          <p className={styles.summary}>{page.summary}</p>
          <div className={styles.actions} data-cta="trust_hero">
            <Link className={styles.primary} href={primary.href}>
              {primary.label} <span aria-hidden="true">→</span>
            </Link>
            <Link className={styles.secondary} href={secondary.href}>{secondary.label}</Link>
          </div>
          <ul className={styles.proof}>
            {page.proof.map((item) => (
              <li key={item.text}><strong>{item.strong}</strong> {item.text}</li>
            ))}
          </ul>
          {page.showUpdatedAt ? (
            <p className={styles.updated}>
              Son güncelleme: <time dateTime={page.updatedAt}>{dateFormat.format(new Date(page.updatedAt))}</time>
            </p>
          ) : null}
        </div>
        <figure className={styles.heroArt}>
          <div className={styles.heroFrame}>
            <Image
              src={image.src}
              alt={image.alt}
              fill
              priority
              sizes="(max-width: 848px) 100vw, 50vw"
              style={{ objectPosition: image.focalPoint }}
            />
          </div>
          <figcaption>
            {image.captions.map((caption) => (
              <span key={caption.label}><RoleIcon role={caption.role} size={30} /> {caption.label}</span>
            ))}
          </figcaption>
        </figure>
      </section>

      <nav className={styles.quickNav} aria-label="Sayfa bölümleri">
        {page.sections.map((section) => (
          <a key={section.id} href={`#${section.id}`}>{section.label}</a>
        ))}
      </nav>

      <section className={styles.promise}>
        <RoleIcon role={promise.role} size={112} />
        <div>
          <h2>{promise.title}</h2>
          {promise.body.map((paragraph) => (
            <p className={styles.lead} key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>
    </>
  );
}
