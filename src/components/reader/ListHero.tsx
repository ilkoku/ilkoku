import Link from "next/link";

import night from "@/components/account/night.module.css";

import styles from "./reader-lists.module.css";

type ListHeroProps = {
  eyebrow: string;
  title: string;
  text: string;
  links?: { label: string; href: string }[];
  /** Bağlantılardan bu sayfayı gösteren. */
  current?: string;
  stats?: { label: string; value: number }[];
};

/** Okur sayfalarının başlığı. Keşif sayfalarında bağlantılar ve sayılar da taşır. */
export function ListHero({ eyebrow, title, text, links, current, stats }: ListHeroProps) {
  return (
    <header className={styles.hero} data-discovery={links !== undefined}>
      <p className={night.eyebrow}>{eyebrow}</p>
      <h1>{title}</h1>
      <p>{text}</p>
      {links ? (
        <nav aria-label="Keşif bağlantıları">
          {links.map(({ label, href }) => (
            <Link key={href} href={href} aria-current={href === current ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
      ) : null}
      {stats ? (
        <dl>
          {stats.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </header>
  );
}
