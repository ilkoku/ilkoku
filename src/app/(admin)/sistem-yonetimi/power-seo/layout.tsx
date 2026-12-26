import type { ReactNode } from "react";

import { SectionTabs } from "@/components/admin/SectionTabs";
import { seoTabs } from "@/content/admin/seo";

export default function SeoLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SectionTabs {...seoTabs} />
      {children}
    </>
  );
}
