import night from "@/components/account/night.module.css";
import { passportPage as page } from "@/content/publisher";
import { hasPermission, type Member } from "@/server/publisher/access";
import type { PassportSource } from "@/server/publisher/passport";

import styles from "./publisher.module.css";

/** Pasaportun hangi yetkiyle açıldığını ve neyi kapsadığını söyler. */
export const PassportNotice = ({ member, source }: { member: Member; source: PassportSource }) => (
  <section className={styles.notice}>
    <div>
      <p className={night.eyebrow}>{member.publisher}</p>
      <h2>{page.title}</h2>
      <p className={styles.hint}>
        {page.source}: {page.sources[source]}
      </p>
    </div>
    <p>{hasPermission(member, "view_authorized_content") ? page.withContent : page.passportOnly}</p>
  </section>
);
