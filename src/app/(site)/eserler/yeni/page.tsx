import type { Metadata } from "next";

import { WorkFeed } from "@/components/catalog/WorkFeed";
import type { SearchParams } from "@/lib/catalog/query";
import { pageMetadata } from "@/lib/metadata";
import { siteText } from "@/server/content/texts";

type Props = { searchParams: Promise<SearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { newWorksPage: page } = await siteText("newWorks");
  const isFiltered = Object.keys(await searchParams).length > 0;
  return pageMetadata({
    title: page.seoTitle,
    description: page.description,
    path: page.path,
    indexed: !isFiltered,
  });
}

export default async function NewWorksPage({ searchParams }: Props) {
  const { newWorksPage: page } = await siteText("newWorks");
  return <WorkFeed page={page} sort="newest" query={await searchParams} />;
}
