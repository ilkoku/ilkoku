"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { contentHome } from "@/content/cms/navigation";
import { adminHome } from "@/content/admin/navigation";

import styles from "./notices.module.css";

type Notice = { id: string; title: string; body: string; level: string };

const isWorkArea = (pathname: string) => [adminHome, contentHome].some((home) => `${pathname}/`.startsWith(`${home}/`));

/** Yayındaki duyurular. Açık sayfalar önceden hazırlandığı için duyurular sayfa açılınca sorulur. */
export function NoticeBanner() {
  const pathname = usePathname();
  const isHidden = isWorkArea(pathname);
  // Giriş ya da çıkıştan sonra başka alana geçilir; hedefli duyurular o zaman değişir.
  const [, area] = pathname.split("/");
  const [notices, setNotices] = useState<Notice[]>([]);

  useEffect(() => {
    const request = new AbortController();
    fetch("/api/announcements", { signal: request.signal })
      .then((response) => (response.ok ? response.json() : []))
      .then(setNotices)
      // Duyuru okunamazsa sayfa duyurusuz görünür.
      .catch(() => {});
    return () => request.abort();
  }, [area]);

  if (isHidden || notices.length === 0) return null;
  return (
    <aside className={styles.notices} aria-label="Duyurular">
      {notices.map(({ id, title, body, level }) => (
        <p key={id} data-level={level}>
          <strong>{title}</strong> {body}
        </p>
      ))}
    </aside>
  );
}
