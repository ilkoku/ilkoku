import Link from "next/link";

import admin from "@/components/admin/admin.module.css";
import styles from "@/components/admin/dashboard.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Facts, Metrics, Panel } from "@/components/admin/Panel";
import { TrendChart } from "@/components/admin/TrendChart";
import { roleNames } from "@/content/account";
import { dashboardPage as page, monthMetrics, queueItems, todayMetrics, type QueueKey } from "@/content/admin/dashboard";
import { userStatus, workStatusOptions } from "@/content/admin/labels";
import { adminPaths } from "@/content/admin/navigation";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { getDashboard } from "@/server/admin/dashboard";
import { getQueue } from "@/server/admin/queue";

export const metadata = { title: page.seoTitle };

const fullDate = new Intl.DateTimeFormat("tr-TR", { dateStyle: "full", timeZone: "Europe/Istanbul" });

export default async function DashboardPage() {
  await requireAdmin();
  const queue = (Object.entries(await getQueue()) as [QueueKey, number][]).filter(([, count]) => count > 0);
  const { today, month, trend, roles, userStates, workStates, publishers, activity } = await getDashboard();
  const memberCount = roles.reduce((total, { _count }) => total + _count, 0);

  return (
    <>
      <PageHeading eyebrow={fullDate.format(new Date())} title={page.title} text={page.text} />

      <Panel title={page.queue.title} count={queue.reduce((total, [, count]) => total + count, 0)}>
        {queue.length > 0 ? (
          <ul className={styles.queue}>
            {queue.map(([key, count]) => {
              const { label, text, href } = queueItems[key];
              return (
                <li key={key}>
                  <Link href={href}>
                    <b>{count.toLocaleString("tr-TR")}</b>
                    <strong>{label}</strong>
                    <span>{text}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={admin.empty}>{page.queue.empty}</p>
        )}
      </Panel>

      <Panel title={page.today.title}>
        <ul className={styles.today}>
          {todayMetrics.map(({ key, label, href }) => (
            <li key={key}>
              <Link href={href} data-empty={today[key] === 0}>
                <strong>{today[key].toLocaleString("tr-TR")}</strong>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title={page.trend.title}>
        <TrendChart days={trend} />
      </Panel>

      <Panel title={page.month.title}>
        <Metrics items={monthMetrics.map(({ key, label }) => ({ label, value: month[key] }))} />
      </Panel>

      <div className={admin.columns}>
        <Panel title={page.roles.title} count={memberCount}>
          <dl className={styles.shares}>
            {roles.map(({ role, _count }) => (
              <div key={role}>
                <dt>{roleNames[role]}</dt>
                <dd aria-hidden="true">
                  <meter max={memberCount} value={_count} />
                </dd>
                <dd>{_count}</dd>
              </div>
            ))}
          </dl>
          <Facts
            items={[
              ...userStates.map(({ status, _count }) => ({ label: `${userStatus[status].label} hesap`, value: _count })),
              ...workStates.map(({ status, _count }) => ({ label: `Eser · ${workStatusOptions[status]}`, value: _count })),
              { label: page.publishers, value: publishers },
            ]}
          />
        </Panel>
        <Panel title={page.activity.title} action={<Link href={adminPaths.log}>{page.activity.all}</Link>}>
          {activity.length > 0 ? (
            <ul className={styles.activity}>
              {activity.map(({ id, label, actor, createdAt }) => (
                <li key={id}>
                  <strong>{label}</strong>
                  <time dateTime={createdAt.toISOString()}>{shortDateTime(createdAt)}</time>
                  <small>{actor ?? page.activity.system}</small>
                </li>
              ))}
            </ul>
          ) : (
            <p className={admin.empty}>{page.activity.empty}</p>
          )}
        </Panel>
      </div>
    </>
  );
}
