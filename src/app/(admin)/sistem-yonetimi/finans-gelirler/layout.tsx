import type { ReactNode } from "react";

import { SectionTabs } from "@/components/admin/SectionTabs";
import { financeTabs } from "@/content/admin/finance";

export default function FinanceLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SectionTabs {...financeTabs} />
      {children}
    </>
  );
}
