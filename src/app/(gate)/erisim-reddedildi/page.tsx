import type { Metadata } from "next";
import Link from "next/link";

import night from "@/components/account/night.module.css";
import { GateCard } from "@/components/gate/GateCard";
import styles from "@/components/gate/gate.module.css";
import { roleNames } from "@/content/account";
import { roleView } from "@/content/admin/role-view";
import { publisherPaths } from "@/content/publisher";
import { accessDenied as page } from "@/content/reader";
import type { UserRole } from "@/generated/prisma/client";
import { accountPath } from "@/lib/account";
import type { SearchParams } from "@/lib/catalog/query";
import { requireUser } from "@/server/account/session";
import { endViewAction } from "@/server/admin/role-view-actions";

export const metadata: Metadata = { title: page.seoTitle, robots: { index: false, follow: false } };

/** Sayfayı açmanın yolu; yalnız üyenin kendi yapabileceği bir adım varsa gösterilir. */
function wayTo(source: string, role: UserRole) {
  if (role === "admin") return { ...page.view, href: `${accountPath}#${roleView.id}` };
  if (source === "publisher-permission") return { ...page.permission, href: publisherPaths.permissions };
  if (["reader", "writer", "editor"].includes(source)) return { ...page.roles, href: `${accountPath}#rol-basvurusu` };
  return null;
}

export default async function AccessDeniedPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const source = String((await searchParams).kaynak);
  const user = await requireUser("/erisim-reddedildi");
  if (source === "gorunum") {
    return (
      <GateCard step={roleView.eyebrow} title={roleView.refused.title}>
        <p>{roleView.refused.text}</p>
        <form action={endViewAction} className={styles.links}>
          <button type="submit" className={night.button}>
            {roleView.banner.end}
          </button>
        </form>
      </GateCard>
    );
  }

  const isAge = source === "18-plus";
  const way = isAge ? null : wayTo(source, user.role);
  const area = page.sources[source];

  return (
    <GateCard step={page.eyebrow} title={isAge ? page.adultTitle : page.title}>
      <p>{isAge ? page.adultText : page.text}</p>
      <p>
        {page.role}: {roleNames[user.role]}
        {area && !isAge ? ` · ${page.area}: ${area}` : null}
      </p>
      {way ? <p>{way.text}</p> : null}
      <div className={styles.links}>
        <Link className={night.button} href={source === "publisher-permission" ? publisherPaths.desk : "/calisma-alanim"}>
          {page.home}
        </Link>
        <Link className={styles.link} href={way?.href ?? accountPath}>
          {way?.link ?? page.account}
        </Link>
      </div>
    </GateCard>
  );
}
