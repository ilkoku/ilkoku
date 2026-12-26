"use client";

import { useEffect, useRef, type HTMLAttributes, type Ref } from "react";

type ScrollRowProps = HTMLAttributes<HTMLElement> & { as?: "div" | "ul" };

/** Yana kayan bağlantı şeridi; açık sayfanın bağlantısını görünen kısma getirir. */
export function ScrollRow({ as: Row = "div", ...props }: ScrollRowProps) {
  const row = useRef<HTMLElement>(null);

  useEffect(() => {
    const strip = row.current;
    const current = strip?.querySelector("[aria-current]");
    if (!strip || !current) return;
    const [outer, inner] = [strip.getBoundingClientRect(), current.getBoundingClientRect()];
    strip.scrollLeft += inner.left - outer.left - (outer.width - inner.width) / 2;
  }, []);

  return <Row ref={row as Ref<HTMLDivElement & HTMLUListElement>} {...props} />;
}
