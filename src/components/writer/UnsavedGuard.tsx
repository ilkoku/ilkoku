"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { writerMessages } from "@/content/writer";

import styles from "./desk.module.css";

const texts = writerMessages.unsaved;

/** Sayfadan götüren düz tıklamanın bağlantısı; yeni sekmede açılan ya da sayfa içine giden bağlantı sayılmaz. */
function leavingLink(event: MouseEvent): string | null {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link || link.target === "_blank" || link.origin !== location.origin) return null;
  return link.pathname === location.pathname ? null : link.pathname + link.search + link.hash;
}

/** Geri tuşunu karşılayan boş adımın tarayıcı geçmişindeki işareti. */
const heldStep = "ilkokuHeld";

/** Kaydedilmemiş form varken sayfadan çıkmadan önce sorar. Yalnız değişiklik varken ekrana konur. */
export function UnsavedGuard({ look = styles }: { look?: Record<string, string> }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  /** Gidilecek adres; tarayıcının geri tuşuyla çıkılıyorsa boştur. */
  const [target, setTarget] = useState("");
  const isLeaving = useRef(false);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const path = leavingLink(event);
      if (!path) return;
      event.preventDefault();
      setTarget(path);
      dialog.current?.showModal();
    };
    // Sekme kapanırken ya da başka siteye giderken soruyu tarayıcı kendi sözleriyle sorar.
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    // Geri tuşu önce formun üstüne konan boş adımı geri alır; sayfa yerinde kalırken soru sorulur.
    const holdBack = () => {
      if (!window.history.state?.[heldStep])
        window.history.pushState({ ...window.history.state, [heldStep]: true }, "", window.location.href);
    };
    const onBack = () => {
      if (isLeaving.current) return;
      holdBack();
      setTarget("");
      dialog.current?.showModal();
    };
    holdBack();
    window.addEventListener("popstate", onBack);
    window.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      window.removeEventListener("popstate", onBack);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, []);

  const leave = () => {
    isLeaving.current = true;
    if (target) router.push(target);
    else window.history.go(-2);
  };

  return (
    <dialog ref={dialog} className={look.dialog} aria-label={texts.title}>
      <p>{texts.text}</p>
      <form method="dialog">
        <button className={look.outline} onClick={leave}>
          {texts.leave}
        </button>
        <button className={look.primary}>{texts.stay}</button>
      </form>
    </dialog>
  );
}
