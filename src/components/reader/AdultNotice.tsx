import Link from "next/link";

import night from "@/components/account/night.module.css";
import { adultNotice } from "@/content/reader";
import { consentPath, type AgeAccess } from "@/server/age/access";

import styles from "./reader-lists.module.css";

/** Yetişkin olup 18+ içeriği açmamış üyeye, listenin neden eksik olduğunu söyler. */
export function AdultNotice({ age, path }: { age: AgeAccess; path: string }) {
  if (!age.isAdult || age.canReadAdult) return null;

  return (
    <section className={styles.notice}>
      <p className={night.eyebrow}>{adultNotice.eyebrow}</p>
      <h2>{adultNotice.title}</h2>
      <p>{adultNotice.text}</p>
      <Link href={consentPath(path)}>{adultNotice.action}</Link>
    </section>
  );
}
