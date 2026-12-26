"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { workFrame as texts } from "@/content/admin/navigation";
import { clearAnnouncement, getAnnouncement, leaveAnnouncement, subscribeAnnouncement } from "@/lib/announcement";

import styles from "./frame.module.css";

const shownFor = 10_000;

/** Son işlemin sonucu; bir süre sonra kendiliğinden kapanır. */
export function Announcement() {
  const announcement = useSyncExternalStore(subscribeAnnouncement, getAnnouncement, () => null);

  const pathname = usePathname();
  useEffect(leaveAnnouncement, [pathname]);

  useEffect(() => {
    if (!announcement) return;
    const timer = setTimeout(clearAnnouncement, shownFor);
    return () => clearTimeout(timer);
  }, [announcement]);

  return (
    <div className={styles.announcement} role="status">
      {announcement ? (
        <p key={announcement.id}>
          {announcement.text}
          <button type="button" aria-label={texts.dismiss} onClick={clearAnnouncement}>
            ×
          </button>
        </p>
      ) : null}
    </div>
  );
}
