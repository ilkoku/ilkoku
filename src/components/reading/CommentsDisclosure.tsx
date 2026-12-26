"use client";

import { useEffect, useRef, type ReactNode } from "react";

type CommentsDisclosureProps = { className: string; summary: ReactNode; children: ReactNode };

/** Açılıp kapanan yorumlar. Adres bir yorumu gösteriyorsa bölüm açılır ve o yoruma inilir. */
export function CommentsDisclosure({ className, summary, children }: CommentsDisclosureProps) {
  const section = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const show = () => {
      const { hash } = window.location;
      const comment = hash.startsWith("#yorum") ? document.getElementById(hash.slice(1)) : null;
      if (!comment || !section.current) return;
      section.current.open = true;
      comment.scrollIntoView({ block: "center" });
    };
    show();
    window.addEventListener("hashchange", show);
    return () => window.removeEventListener("hashchange", show);
  }, []);

  return (
    // Tarayıcı bölümü React'ten önce kendisi açmış olabilir.
    <details ref={section} className={className} id="yorumlar" suppressHydrationWarning>
      <summary>{summary}</summary>
      {children}
    </details>
  );
}
