import type { ReactNode } from "react";

import { PublicSiteFrame } from "@/components/layout/PublicSiteFrame";

// LiveHomepageFooter imports the shared public footer stylesheet.
import "./real-covers.css";

export default function ForWritersLayout({ children }: { children: ReactNode }) {
  return <PublicSiteFrame>{children}</PublicSiteFrame>;
}
