"use client";

import { useEffect, useRef } from "react";

import styles from "./atmosphere.module.css";

type ArrivalProps = { sentence: string; onDone: () => void };

const full = 3600;
const brief = 1100;
const seenKey = "ilkoku-varis";

/** Tarayıcı saklamaya izin vermiyorsa her açılış ilk açılış sayılır. */
function hasSeen(): boolean {
  try {
    return sessionStorage.getItem(seenKey) !== null;
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(seenKey, "1");
  } catch {
    // Saklanamazsa cümle bir sonraki açılışta yine tam süreyle görünür.
  }
}

/**
 * Yazı ekranı açılırken sahne ve türün cümlesi birkaç saniye yalnız kalır; bir tuş ya da dokunuş geçer.
 * Aynı oturumda ekran yeniden açılınca bir an görünür, yazarı bekletmez.
 */
export function Arrival({ sentence, onDone }: ArrivalProps) {
  const line = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const duration = hasSeen() ? brief : full;
    line.current?.style.setProperty("--arrival", `${duration}ms`);
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finish = () => {
      markSeen();
      onDone();
    };
    const timer = setTimeout(finish, isStill ? 0 : duration);
    window.addEventListener("pointerdown", finish);
    window.addEventListener("keydown", finish);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("keydown", finish);
    };
  }, [onDone]);

  return <p ref={line} className={styles.arrival}>{sentence}</p>;
}
