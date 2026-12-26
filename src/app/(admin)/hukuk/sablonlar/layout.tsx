import type { ReactNode } from "react";

import { SectionTabs } from "@/components/admin/SectionTabs";
import { templateTabs } from "@/content/admin/contracts";

export default function TemplatesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SectionTabs {...templateTabs} />
      {children}
    </>
  );
}
