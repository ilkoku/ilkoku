import Link from "next/link";

import { roleView as page } from "@/content/admin/role-view";
import { adminPaths } from "@/content/admin/navigation";
import { viewAsAction } from "@/server/admin/role-view-actions";

import styles from "./overview.module.css";

/** Yöneticinin Hesabım sayfasındaki rol seçimi. */
export const RoleView = () => (
  <section id={page.id}>
    <p className={styles.eyebrow}>{page.eyebrow}</p>
    <h2>{page.title}</h2>
    <p>{page.text}</p>
    <div className={styles.choices}>
      <Link href="/okuyucu" className={styles.button}>
        {page.open.reader}
      </Link>
      {(["writer", "editor"] as const).map((role) => (
        <form key={role} action={viewAsAction.bind(null, role)}>
          <button type="submit" className={styles.button}>
            {page.open[role]}
          </button>
        </form>
      ))}
      <Link href={adminPaths.publishers} className={styles.button}>
        {page.open.publisher}
      </Link>
    </div>
  </section>
);
