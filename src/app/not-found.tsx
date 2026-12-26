import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/brand/ilkoku-logo-desktop-retina.png";
import site from "@/components/ui/site.module.css";

import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <main className={styles.page}>
      <Link href="/" className={styles.logo} aria-label="İlkOku ana sayfası">
        <Image src={logo} alt="" sizes="144px" />
      </Link>
      <p className={styles.code}>404</p>
      <h1 className={styles.title}>Sayfa bulunamadı.</h1>
      <p className={styles.text}>Aradığın sayfa taşınmış, silinmiş veya henüz yazılmamış olabilir.</p>
      <Link href="/" className={site.primary}>
        Ana sayfaya dön
      </Link>
    </main>
  );
}
