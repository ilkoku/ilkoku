import type { Metadata } from "next";

import { readingPage } from "@/content/reader";

export const metadata: Metadata = { title: readingPage.seoTitle, robots: { index: false, follow: false } };

export default function ReadingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
