"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

import { BusyButton } from "@/components/ui/BusyButton";

type FavoriteButtonProps = {
  isFavorite: boolean;
  /** Yalnız simge gösterilince ekran okuyucuya söylenecek ad. */
  name: string;
  labels?: { add: string; remove: string };
  className?: string;
};

/** İçinde durduğu favori formunu gönderir; sonucu ekran okuyucuya da söyler. */
export function FavoriteButton({ isFavorite, name, labels, className }: FavoriteButtonProps) {
  const { pending } = useFormStatus();
  const [isPressed, setIsPressed] = useState(false);
  const text = labels && (isFavorite ? labels.remove : labels.add);

  return (
    <>
      <BusyButton
        type="submit"
        className={className}
        isBusy={pending}
        aria-pressed={text ? undefined : isFavorite}
        aria-label={text ? `${name}: ${text}` : `${name}: favori`}
        onClick={() => setIsPressed(true)}
      >
        <span aria-hidden="true">{isFavorite ? "♥" : "♡"}</span>
        {text}
      </BusyButton>
      <span className="sr-only" role="status">
        {isPressed && !pending ? `${name} ${isFavorite ? "favorilerine eklendi" : "favorilerinden çıkarıldı"}.` : null}
      </span>
    </>
  );
}
