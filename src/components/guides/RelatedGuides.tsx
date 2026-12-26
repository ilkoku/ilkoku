import Link from "next/link";

import { pickGuides, type GuideContent, type Hub } from "@/lib/writing-school";

import styles from "./panels.module.css";

export function RelatedGuides({ hub, content }: { hub: Hub; content: GuideContent }) {
  const links = pickGuides(content.related).map((guide) => ({ href: guide.href, label: `${guide.label} eğitimi` }));
  if (content.bridge) links.unshift(content.bridge);

  return (
    <aside className={styles.panel} aria-label="İlgili yazarlık eğitimleri">
      <p className={styles.eyebrow}>İlgili eğitimler</p>
      <h2>{hub.title} yolculuğunda devam et.</h2>
      <p className={styles.note}>
        Bu rehber, <Link href={hub.href} prefetch={false}>{hub.title} ana eğitiminin</Link> bir parçasıdır. Konuyu komşu
        türlerle karşılaştırmak için ilgili rehberlere geçebilirsin.
      </p>
      <ul className={styles.related}>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} prefetch={false}>{link.label} →</Link>
          </li>
        ))}
      </ul>
    </aside>
  );
}
