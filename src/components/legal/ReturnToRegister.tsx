"use client";

import { useIsMember } from "@/lib/use-is-member";
import { useGoBack } from "@/lib/use-go-back";

/** Kayıt formundan yeni sekmede açıldıysa sekmeyi kapatır ve yarım kalan forma döner. */
export function ReturnToRegister() {
  const isMember = useIsMember();
  const goBack = useGoBack(isMember ? "/" : "/kayit");

  return (
    <button type="button" onClick={() => (window.opener ? window.close() : goBack())}>
      {isMember ? "Geri dön" : "Kayıt ekranına dön"}
    </button>
  );
}
