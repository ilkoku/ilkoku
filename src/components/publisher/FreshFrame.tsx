"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Üye sekmeye dönünce menüyü yeniler: yetkisi başka bir cihazdan değiştirilmiş olabilir. */
export function FreshFrame() {
  const router = useRouter();

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [router]);

  return null;
}
