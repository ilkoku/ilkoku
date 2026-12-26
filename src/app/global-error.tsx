"use client";

import { ErrorPage } from "@/components/error/ErrorPage";

import "./globals.css";

/** Ortak çerçeve de açılamadığında bütün sayfanın yerine geçer. */
export default function GlobalError(props: { error: unknown; retry: () => void }) {
  return (
    <html lang="tr">
      <body>
        <title>Sayfa açılamadı | İlkOku</title>
        <ErrorPage {...props} />
      </body>
    </html>
  );
}
