"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { flashes, type FlashName } from "@/content/flash";
import { flashCookie } from "@/lib/flash";

import styles from "./Flash.module.css";

/** Çerezdeki sonucu bir kez okur ve siler. */
function takeFlash(): FlashName | null {
  const name = document.cookie.split("; ").find((pair) => pair.startsWith(`${flashCookie}=`))?.split("=")[1];
  if (!name) return null;
  document.cookie = `${flashCookie}=; path=/; max-age=0`;
  return name in flashes ? (name as FlashName) : null;
}

/** Biten işin sonucu; üye kapatana ya da başka sayfaya geçene kadar durur. */
export function Flash() {
  const pathname = usePathname();
  const [shown, setShown] = useState<{ name: FlashName; pathname: string } | null>(null);

  useEffect(() => {
    // Çerez ancak tarayıcıda okunur; ilk çizim sunucununkiyle aynı kalsın diye sonradan bakılır.
    const timer = setTimeout(() => {
      const name = takeFlash();
      if (name) setShown({ name, pathname });
    });
    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <div className={styles.flash} role="status">
      {shown?.pathname === pathname ? (
        <p>
          {flashes[shown.name]}
          <button type="button" aria-label="Kapat" onClick={() => setShown(null)}>
            ×
          </button>
        </p>
      ) : null}
    </div>
  );
}
