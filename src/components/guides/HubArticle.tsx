import Link from "next/link";
import type { ReactNode } from "react";

import { getGuidesByHub, pickGuides, type Hub } from "@/lib/writing-school";

import styles from "./hub.module.css";

type PanelProps = {
  eyebrow: string;
  title: string;
  tone?: "white" | "cream" | "lavender" | "night";
  children: ReactNode;
};

function Panel({ eyebrow, title, tone = "white", children }: PanelProps) {
  return (
    <section className={styles.panel} data-tone={tone}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function GuideLink({ href, title, text }: { href: string; title: string; text: string }) {
  return (
    <Link href={href} prefetch={false}>
      <strong>{title}</strong>
      <span>{text} →</span>
    </Link>
  );
}

/** Ana kategori sayfası: kategoriyi anlatır, sonra türe özel rehberlere açılır. */
export function HubArticle({ hub }: { hub: Hub }) {
  const guides = getGuidesByHub(hub.slug);
  // Öne çıkanlarda yalnız arama dizinine açık rehberler gösterilir.
  const featured = pickGuides(hub.featured).filter((guide) => guide.indexed);

  return (
    <article className={styles.hub}>
      <header className={styles.hero}>
        <p className={styles.heroLabels}>
          <span className={styles.eyebrow}>Yazarlık Eğitimi · Ana Kategori</span>
          <span className={styles.count}>{guides.length} tür · türe özel eğitim</span>
        </p>
        <h1>{hub.title}</h1>
        <p className={styles.lead}>{hub.lead}</p>
        <p>{hub.promise}</p>
      </header>

      <div className={styles.pair}>
        <Panel eyebrow="Temel çerçeve" title={`${hub.title} nedir?`}>
          <p>{hub.definition}</p>
        </Panel>
        <Panel eyebrow="Tür mantığı" title="Her tür aynı şekilde yazılmaz." tone="night">
          <p>{hub.difference}</p>
        </Panel>
      </div>

      <Panel
        eyebrow="Bu kategoride ne öğreneceksin?"
        title="Türlere geçmeden önce bu dört temel yazarlık problemini gör."
        tone="cream"
      >
        <ul className={styles.foundations}>
          {hub.foundations.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel eyebrow="Türünü seçmeden önce" title={hub.choiceHeading}>
        <p>{hub.choiceIntro}</p>
        <ul className={styles.signals}>
          {hub.choiceSignals.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel eyebrow="Uygulamalı tür karşılaştırması" title={hub.workedExample.heading}>
        <p>{hub.workedExample.scenario}</p>
        <p>{hub.workedExample.comparison}</p>
        <div className={styles.assignment}>
          <h3>Kendi taslağında dene</h3>
          <p>{hub.workedExample.assignment}</p>
        </div>
      </Panel>

      {featured.length > 0 ? (
        <Panel
          eyebrow="Öne çıkan başlangıç rehberleri"
          title="Önce bu rehberlerle güçlü bir temel kur."
          tone="lavender"
        >
          <p>
            Bu rehberler, kategori içindeki temel yazarlık problemlerini farklı çalışma biçimleriyle ele alır. İhtiyacına
            en yakın rehberden başlayıp diğer türlere daha sonra geçebilirsin.
          </p>
          <ul className={styles.guides}>
            {featured.map((guide) => (
              <li key={guide.slug}>
                <GuideLink href={guide.href} title={`${guide.label} yazarlık rehberi`} text={guide.summary} />
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <Panel eyebrow="Eğitim yolculuğu" title="Bilgiyi okumaktan gerçek eser üretmeye geç." tone="night">
        <p>
          İlkOku’daki tür eğitimleri birbirinden farklıdır; fakat hepsi seni fikir aşamasından uygulanabilir taslağa ve
          revizyona taşır. Bu kategori için genel çalışma hattı şöyle işler:
        </p>
        <ol className={styles.path}>
          {hub.learningPath.map((item, index) => (
            <li key={item.title}>
              <p className={styles.stage}>Aşama {index + 1}</p>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
      </Panel>

      <div className={styles.outcome}>
        <Panel eyebrow="Somut çıktı" title={hub.outcomeHeading} tone="lavender">
          <p>{hub.outcomeIntro}</p>
        </Panel>
        <section className={styles.outcomeList}>
          <h3 className={styles.eyebrow}>Eğitim sonunda elinde olacaklar</h3>
          <ul className={styles.bullets}>
            {hub.outcomes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <Panel eyebrow="Şimdi eğitime geç" title="Yazmak istediğin türü seç.">
        <p>{hub.invitation}</p>
        <ul className={styles.guides}>
          {guides.map((guide) => (
            <li key={guide.slug}>
              <GuideLink
                href={guide.href}
                title={`${guide.label} eğitimi`}
                text={`${guide.label} yazarlığına özel rehbere geç`}
              />
            </li>
          ))}
        </ul>
      </Panel>
    </article>
  );
}
