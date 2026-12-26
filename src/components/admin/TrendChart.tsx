import type { CSSProperties } from "react";

import { dashboardPage, trendSeries } from "@/content/admin/dashboard";
import type { TrendDay } from "@/server/admin/dashboard";

import styles from "./dashboard.module.css";

const weekday = new Intl.DateTimeFormat("tr-TR", { weekday: "short", timeZone: "Europe/Istanbul" });
const { trend: texts } = dashboardPage;

/** Her sayının kendi grafiği vardır: üye sayısı yanında az sayıdaki inceleme de okunur kalır. */
export const TrendChart = ({ days }: { days: TrendDay[] }) => (
  <ul className={styles.trends}>
    {trendSeries.map(({ key, label }) => {
      const counts = days.map((day) => day[key]);
      const highest = Math.max(1, ...counts);
      return (
        <li key={key}>
          <h3>{label}</h3>
          <p>{texts.total(counts.reduce((total, count) => total + count, 0))}</p>
          <ol className={styles.bars} aria-label={texts.label(label)}>
            {days.map(({ day }, index) => (
              <li key={day.toISOString()} style={{ "--share": counts[index] / highest } as CSSProperties}>
                <span data-empty={counts[index] === 0}>{counts[index].toLocaleString("tr-TR")}</span>
                <small>{weekday.format(day)}</small>
              </li>
            ))}
          </ol>
        </li>
      );
    })}
  </ul>
);
