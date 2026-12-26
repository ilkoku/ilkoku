"use client";

import { useRouter } from "next/navigation";

/** Tarayıcının Navigation API'si; `canGoBack` yalnız bu sitedeki önceki sayfaları sayar. */
type NavigationWindow = Window & { navigation?: { canGoBack: boolean } };

/** Geldiği sayfaya, bu sitede önceki sayfa yoksa verilen adrese döner. */
export function useGoBack(fallback: string) {
  const router = useRouter();
  return () => {
    if ((window as NavigationWindow).navigation?.canGoBack) router.back();
    else router.push(fallback);
  };
}
