import Link from "next/link";
import type { ReactNode } from "react";

import { SchoolLayout } from "@/components/content/SchoolLayout";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { getGuidesByHub, hubs, type Hub } from "@/lib/writing-school";

import styles from "@/components/ui/tabs.module.css";

function HubTabs({ active }: { active: string }) {
  return (
    <nav className={styles.tabs} aria-label="Yazarlık rehberi kategorileri">
      <ScrollRow as="ul">
        {hubs.map((hub) => (
          <li key={hub.slug}>
            <Link href={hub.href} prefetch={false} aria-current={hub.slug === active ? "true" : undefined}>
              {hub.title}
            </Link>
          </li>
        ))}
      </ScrollRow>
    </nav>
  );
}

type GuideShellProps = {
  hub: Hub;
  /** Açık olan rehber; kategori sayfasında boştur. */
  activeGuide?: string;
  children: ReactNode;
};

/** Yazarlık Okulu sayfalarının çerçevesi: kategori sekmeleri ve kategorinin tür listesi. */
export function GuideShell({ hub, activeGuide, children }: GuideShellProps) {
  const links = getGuidesByHub(hub.slug).map((guide) => ({
    href: guide.href,
    label: guide.label,
    active: guide.slug === activeGuide,
  }));

  return (
    <SchoolLayout
      title={hub.title}
      menuLabel={`${hub.title} eser türleri`}
      links={links}
      tabs={<HubTabs active={hub.slug} />}
    >
      {children}
    </SchoolLayout>
  );
}
