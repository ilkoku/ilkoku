"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";

import page from "@/app/not-found.module.css";
import logo from "@/assets/brand/ilkoku-logo-desktop-retina.png";
import site from "@/components/ui/site.module.css";

import styles from "./error-page.module.css";

type ErrorPageProps = { error: unknown; retry: () => void };

/** Sayfa açılamadığında görünür; yenilemeden yeniden denenebilir. */
export function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => console.error(error), [error]);

  return (
    <main className={page.page}>
      <Link href="/" className={page.logo} aria-label="İlkOku ana sayfası">
        <Image src={logo} alt="" sizes="144px" />
      </Link>
      <h1 className={page.title}>Bu sayfa açılamadı.</h1>
      <p className={page.text}>Bizden kaynaklanan bir sorun oldu. Yeniden dene; sürerse biraz sonra tekrar gel.</p>
      <div className={styles.actions}>
        <button type="button" className={site.primary} onClick={retry}>
          Yeniden dene
        </button>
        <Link href="/" className={site.secondary}>Ana sayfaya dön</Link>
      </div>
    </main>
  );
}
