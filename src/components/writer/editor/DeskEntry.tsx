"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ComponentProps } from "react";

import { WritingDesk } from "./WritingDesk";

/** Yazarın ayrıldığı açılışlar. */
const left = new Set<string>();

type DeskEntryProps = ComponentProps<typeof WritingDesk> & {
  /** Sunucunun bu açılışa verdiği kimlik; her okumada yenidir. */
  opening: string;
};

/**
 * Tarayıcının geri düğmesi sayfayı ilk açıldığı andaki verisiyle geri getirir. Eski metin ekrana
 * hiç konmaz: kayıt yeniden okunur, yazı ekranı ondan sonra kurulur.
 */
export function DeskEntry({ opening, ...desk }: DeskEntryProps) {
  const router = useRouter();
  const [isWaiting, setIsWaiting] = useState(() => left.has(opening));
  if (isWaiting && !left.has(opening)) setIsWaiting(false);

  useEffect(() => {
    if (isWaiting) router.refresh();
  }, [isWaiting, router]);
  useEffect(
    () => () => {
      left.add(opening);
    },
    [opening],
  );

  return isWaiting ? null : <WritingDesk {...desk} />;
}
