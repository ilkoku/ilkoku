"use client";

import { Scene } from "@/components/writer/atmosphere/Scene";
import type { FamilyName } from "@/lib/writer/atmosphere/families";

import styles from "./front-matter.module.css";

/** Kapağın arkasında türün sahnesi: yazarın yazarken gördüğünün soluk ve hareketsiz hali. */
export function BookCoverScene({ name }: { name: FamilyName }) {
  return (
    <div className={styles.scene} aria-hidden="true">
      <Scene name={name} isSoft={false} hasMotion={false} answers={0} />
    </div>
  );
}
