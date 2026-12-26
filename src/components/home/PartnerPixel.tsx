"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";

import { hasMarketingConsent, onChoice } from "@/lib/privacy";

import styles from "./partner-banner.module.css";

const beforeConsent = () => false;

/** Reklam ortağının sayım görseli. Ziyaretçi pazarlama çerezlerine izin vermeden ortağa hiçbir istek gitmez. */
export function PartnerPixel({ src }: { src: string }) {
  const isAllowed = useSyncExternalStore(onChoice, hasMarketingConsent, beforeConsent);
  if (!isAllowed) return null;
  return <Image className={styles.pixel} src={src} alt="" width={1} height={1} unoptimized suppressHydrationWarning />;
}
