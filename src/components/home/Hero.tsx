import Image from "next/image";
import Link from "next/link";

import { siteText } from "@/server/content/texts";

import styles from "./home.module.css";

const proofIcons = [
  <path key="kalkan" d="M12 3 20 6v6c0 4.8-3.2 7.4-8 9-4.8-1.6-8-4.2-8-9V6l8-3Zm-3.5 9 2.2 2.2 4.8-5" />,
  <path key="kalem" d="M4 20h4L18.2 9.8a2.1 2.1 0 1 0-3-3L5 17l-1 3Zm9.8-11.8 3 3M4 4h7" />,
  <path key="yapi" d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6" />,
];

export async function Hero() {
  const { hero } = await siteText("home");

  return (
    <section className={styles.hero}>
      <div className={styles.heroCopy}>
        <p className={styles.eyebrow}>{hero.eyebrow}</p>
        <h1>
          {hero.lines.map((line) => (
            <span key={line}>{line} </span>
          ))}
        </h1>
        <p className={styles.lead}>{hero.description}</p>
        <div className={styles.actions} data-cta="home_hero">
          <Link href={hero.primary.href} className={styles.primary}>
            {hero.primary.label} <span aria-hidden="true">→</span>
          </Link>
          <Link href={hero.secondary.href} className={styles.secondary}>{hero.secondary.label}</Link>
        </div>
      </div>
      <div className={styles.heroPhoto}>
        <Image src={hero.image.src} alt={hero.image.alt} fill priority quality={75} sizes="100vw" />
      </div>
      <ul className={styles.proof}>
        {hero.proof.map((label, index) => (
          <li key={label}>
            <svg className={styles.lineIcon} viewBox="0 0 24 24" aria-hidden="true">{proofIcons[index]}</svg>
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
