import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import logo from "@/assets/brand/ilkoku-logo-desktop-retina.png";
import night from "@/components/account/night.module.css";

import styles from "./gate.module.css";

type GateCardProps = { step: string; title: string; children: ReactNode };

/** Yaş, onay ve yetki kapılarının çerçevesi: ortada logo, altında tek kart. */
export function GateCard({ step, title, children }: GateCardProps) {
  return (
    <main className={styles.page}>
      <Link href="/" aria-label="İlkOku ana sayfası">
        <Image src={logo} alt="" sizes="160px" priority />
      </Link>
      <section className={styles.card}>
        <header>
          <p className={night.eyebrow}>{step}</p>
          <h1>{title}</h1>
        </header>
        {children}
      </section>
    </main>
  );
}
