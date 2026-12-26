import Image from "next/image";
import Link from "next/link";

import { siteText } from "@/server/content/texts";

import styles from "./home.module.css";

export async function Roles() {
  const { roles } = await siteText("home");

  return (
    <section className={styles.roles} id="roller">
      <div className={styles.shell}>
        <header className={styles.heading}>
          <p className={styles.eyebrow}>{roles.eyebrow}</p>
          <h2 className={styles.title}>{roles.title}</h2>
          <p>{roles.text}</p>
        </header>
        <div className={styles.roleGrid} data-cta="home_role">
          {roles.items.map((role) => (
            <Link key={role.title} href={role.href} className={styles.role}>
              <Image src={role.icon} alt="" width={136} height={136} unoptimized />
              <h3>{role.title}</h3>
              <p>{role.description}</p>
              <ul>
                {role.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
              <strong>
                {role.cta} <span aria-hidden="true">→</span>
              </strong>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
