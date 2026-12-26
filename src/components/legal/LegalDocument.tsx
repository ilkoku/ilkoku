import Link from "next/link";
import type { ReactNode } from "react";

import styles from "./legal.module.css";

type Section = { title: string; paragraphs?: readonly string[]; bullets?: readonly string[] };

type LegalDocumentProps = {
  path: string;
  menu: { label: string; links: readonly { href: string; label: string }[] };
  eyebrow: string;
  title: string;
  text: string;
  /** Güncelleme tarihi veya sürüm. */
  stamp: string;
  opening?: string;
  sections: readonly Section[];
  /** Metnin altındaki renkli kutu. */
  footer: ReactNode;
};

/** Yasal metinlerin ortak sayfası: solda metinler arası gezinme, sağda belge. */
export function LegalDocument({ path, menu, eyebrow, title, text, stamp, opening, sections, footer }: LegalDocumentProps) {
  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <nav className={styles.menu} aria-label={menu.label}>
          {menu.links.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={href === path ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>

        <article className={styles.document}>
          <header>
            <span>{eyebrow}</span>
            <h1>{title}</h1>
            <p>{text}</p>
            <small>{stamp}</small>
          </header>

          {opening ? <p className={styles.opening}>{opening}</p> : null}

          {sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              {section.paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {section.bullets ? (
                <ul>
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}

          <footer>{footer}</footer>
        </article>
      </div>
    </div>
  );
}
