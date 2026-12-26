"use client";

import { useEffect, useRef, type ComponentProps } from "react";

type DeskPanelProps = Omit<ComponentProps<"details">, "open"> & {
  isOpen: boolean;
  /** Geniş ekranda baştan açık durur; telefonda sonuçları aşağı itmesin diye kapanır. */
  isWideOpen?: boolean;
};

export function DeskPanel({ isOpen, isWideOpen = false, ...details }: DeskPanelProps) {
  const panel = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (!isOpen && panel.current && window.matchMedia("(max-width: 48rem)").matches) panel.current.open = false;
  }, [isOpen]);

  return <details ref={panel} open={isOpen || isWideOpen} {...details} />;
}
