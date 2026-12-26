import Image from "next/image";

import { siteText } from "@/server/content/texts";

import styles from "./home.module.css";

export async function Benefits() {
  const { benefits } = await siteText("home");

  return (
    <section className={styles.why} id="neden-ilkoku">
      <div className={styles.shell}>
        <header className={styles.heading}>
          <p className={styles.eyebrow}>{benefits.eyebrow}</p>
          <h2 className={styles.title}>{benefits.title}</h2>
        </header>
        <div className={styles.benefitGrid}>
          {benefits.items.map((benefit) => (
            <article key={benefit.title}>
              <Image src={benefit.icon} alt="" width={88} height={88} unoptimized />
              <h3>{benefit.title}</h3>
              <p>{benefit.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
