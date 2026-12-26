import type { ReactNode } from "react";

import { Dropdown } from "@/components/ui/Dropdown";

import styles from "./menu.module.css";

/** Yazı ekranının üst çubuğundaki açılır ayar paneli; dar ekranda düğmesinde yalnız çizimi görünür. */
export function DeskMenu({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Dropdown
      className={styles.menu}
      summary={
        <>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {icon}
          </svg>
          <span>{title}</span>
        </>
      }
    >
      <div className={styles.panel}>{children}</div>
    </Dropdown>
  );
}
