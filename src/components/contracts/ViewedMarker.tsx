"use client";

import { useEffect } from "react";

import { markViewedAction } from "@/server/contracts/actions";

/** Sözleşmenin alıcının ekranında açıldığını bildirir. */
export function ViewedMarker({ contractId }: { contractId: string }) {
  useEffect(() => {
    void markViewedAction(contractId);
  }, [contractId]);
  return null;
}
