import type { ReactNode } from "react";

import { SectionTabs } from "@/components/admin/SectionTabs";
import { salesTabs } from "@/content/admin/commerce";

export default function SalesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SectionTabs {...salesTabs} />
      {children}
    </>
  );
}
