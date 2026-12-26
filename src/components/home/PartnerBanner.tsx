import Image from "next/image";

import { siteText } from "@/server/content/texts";

import { PartnerPixel } from "./PartnerPixel";
import styles from "./partner-banner.module.css";

const linkProps = { target: "_blank", rel: "sponsored nofollow noopener noreferrer" };

/**
 * İş ortağı reklamı. İki görselden yalnız ekrana uyanı görünür ve indirilir.
 * Reklam engelleyiciler bu öğelerin stilini React'ten önce değiştirir; suppressHydrationWarning
 * yalnız bu beklenen farkın uyarısını kapatır.
 */
export async function PartnerBanner() {
  const { partner } = await siteText("partner");
  if (!partner.isVisible) return null;

  return (
    <section className={styles.banner}>
      <div className={styles.panel}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>{partner.eyebrow}</p>
          <h2>{partner.title}</h2>
          <a href={partner.text.href} {...linkProps} suppressHydrationWarning>{partner.text.label}</a>
          <PartnerPixel src={partner.text.pixel} />
          <small>İş ortağı bağlantısı</small>
        </div>
        {partner.creatives.map((creative) => (
          <a
            key={creative.screen}
            className={styles[creative.screen]}
            href={creative.href}
            {...linkProps}
            suppressHydrationWarning
          >
            <Image
              src={creative.src}
              alt={partner.alt}
              width={creative.width}
              height={creative.height}
              suppressHydrationWarning
            />
          </a>
        ))}
      </div>
    </section>
  );
}
