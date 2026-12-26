"use client";

import { usePathname } from "next/navigation";

import { useGoBack } from "@/lib/use-go-back";

import styles from "./BackButton.module.css";

const pagesWithBackButton = new Set([
  "/hakkimizda",
  "/nasil-calisir",
  "/editoryal-standartlar",
  "/icerik-ve-yas-politikasi",
  "/topluluk-kurallari",
  "/telif-bildirimi",
  "/yazarlar-icin",
  "/okurlar-icin",
  "/editorler-icin",
  "/yayinevleri-icin",
  "/editorler",
  "/yardim",
]);

/** Tanıtım sayfalarının üstündeki "Geri": geldiği sayfaya, yoksa bir üst sayfaya döner. */
export function BackButton() {
  const pathname = usePathname();
  const isEditorProfile = pathname.startsWith("/editorler/");
  const goBack = useGoBack(isEditorProfile ? "/editorler" : "/");

  if (!isEditorProfile && !pagesWithBackButton.has(pathname)) return null;

  return (
    <div className={styles.back}>
      <button type="button" onClick={goBack} aria-label="Geri: geldiğin sayfaya dön">
        <span aria-hidden="true">←</span> Geri
      </button>
    </div>
  );
}
