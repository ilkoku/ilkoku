import type { ReactNode } from "react";

import { BackButton } from "./BackButton";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { SkipLink } from "./SkipLink";

/** Üst çubuk ve alt bilgi arasındaki standart sayfa. Kitap sayfaları bu çerçeveyi kullanmaz. */
export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SkipLink />
      <SiteHeader />
      <main id="icerik" className="flex-1 bg-white">
        <BackButton />
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
