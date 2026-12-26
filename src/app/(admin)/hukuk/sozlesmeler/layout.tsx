import type { ReactNode } from "react";

import { SectionTabs } from "@/components/admin/SectionTabs";
import { contractTabs } from "@/content/admin/contracts";

export default function ContractsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SectionTabs {...contractTabs} />
      {children}
    </>
  );
}
