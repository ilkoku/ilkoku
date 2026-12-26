import Link from "next/link";

import { RoleIcon } from "@/components/audience/RoleIcon";
import type { RoleName } from "@/lib/audience";

import styles from "./how-it-works.module.css";

type RoleCardProps = { role: RoleName; name: string; duties: readonly string[] };

export function RoleCard({ role, name, duties }: RoleCardProps) {
  return (
    <article className={styles.role}>
      <header>
        <RoleIcon role={role} size={80} />
        <div>
          <p>{name} rolü</p>
          <h3 className={styles.subtitle}>{name}</h3>
        </div>
      </header>
      <ul className={styles.bullets}>
        {duties.map((duty) => <li key={duty}>{duty}</li>)}
      </ul>
      <Link className={styles.roleLink} href={`/kayit?rol=${role}`}>
        {name} alanına git <span aria-hidden="true">→</span>
      </Link>
    </article>
  );
}
