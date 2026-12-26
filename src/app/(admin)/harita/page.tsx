import Link from "next/link";

import admin from "@/components/admin/admin.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Panel } from "@/components/admin/Panel";
import styles from "@/components/admin/site-map.module.css";
import { adminPaths } from "@/content/admin/navigation";
import { roleView } from "@/content/admin/role-view";
import { journeySteps, siteMapPage as page, type JourneyStep } from "@/content/admin/site-map";
import { accountPath } from "@/lib/account";
import { requireAdmin } from "@/server/admin/access";
import { getAreas, getJourney } from "@/server/admin/site-map";

export const metadata = { title: page.seoTitle };

export default async function SiteMapPage() {
  await requireAdmin(adminPaths.siteMap);
  const counts = await getJourney();
  const areas = await getAreas();

  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={page.title} text={page.text} />
      <Panel title={page.journey}>
        <ol className={styles.journey}>
          {(Object.keys(journeySteps) as JourneyStep[]).map((step) => {
            const { title, unit, href } = journeySteps[step];
            return (
              <li key={step}>
                <Link href={href}>
                  <strong>{title}</strong>
                  <b>{counts[step].toLocaleString("tr-TR")}</b>
                  <span>{unit}</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </Panel>
      <Panel title={page.areas} count={areas.reduce((total, { pages }) => total + pages.length, 0)}>
        {areas.length === 0 ? <p className={admin.empty}>{page.missing}</p> : null}
        <p className={admin.text}>
          {page.roleNote}{" "}
          <Link className={admin.link} href={`${accountPath}#${roleView.id}`}>
            {page.openRole}
          </Link>
        </p>
        <div className={styles.areas}>
          {areas.map(({ id, title, access, pages }) => (
            <details key={id} className={styles.area}>
              <summary>
                <strong>{title}</strong>
                <span>{page.pageCount(pages.length)}</span>
                <Badge>{access}</Badge>
              </summary>
              <ul>
                {pages.map(({ address, isFixed, name }) => (
                  <li key={address}>
                    {isFixed ? <a href={address}>{name ?? address}</a> : address}
                    {name ? <small> {address}</small> : null}
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </Panel>
    </>
  );
}
