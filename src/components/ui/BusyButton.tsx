import type { ComponentProps, MouseEvent } from "react";

/**
 * İşlem sürerken basılamayan düğme. `disabled` olsaydı klavyeyle gezenin odağı sayfanın başına düşerdi;
 * bu yüzden yerinde kalır, yalnız basışı yok sayar.
 */
export function BusyButton({ isBusy, onClick, ...button }: ComponentProps<"button"> & { isBusy: boolean }) {
  const press = (event: MouseEvent<HTMLButtonElement>) => {
    if (isBusy) event.preventDefault();
    else onClick?.(event);
  };

  return <button {...button} aria-disabled={isBusy || undefined} onClick={press} />;
}
