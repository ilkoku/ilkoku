import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";

import { CustomArticle } from "@/components/content/CustomArticle";
import { emptyPage } from "@/content/custom-page";
import { pageMetadata } from "@/lib/metadata";
import { findRedirect } from "@/server/content/redirects";
import { customPageId } from "@/server/content/text-list";
import { editedText, isTextPublished } from "@/server/content/texts";

type PageProps = { params: Promise<{ sayfa: string[] }> };

/** İçerik Yönetimi'nden açılmış sayfa ya da yönlendirme; ikisi de yoksa adres bulunamaz. */
async function loadPage(params: PageProps["params"]) {
  const parts = (await params).sayfa.map(decodeURIComponent);
  const path = `/${parts.join("/")}`;
  if (parts.length === 1) {
    const textId = customPageId(parts[0]);
    if ((await draftMode()).isEnabled || (await isTextPublished(textId))) {
      const page = await editedText(textId, emptyPage);
      if (page.title) return { path, page };
    }
  }
  const target = await findRedirect(path);
  if (target) permanentRedirect(target);
  notFound();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { path, page } = await loadPage(params);
  return pageMetadata({ title: page.seoTitle, description: page.seoDescription, path, indexed: page.isIndexed });
}

export default async function CustomPageRoute({ params }: PageProps) {
  return <CustomArticle page={(await loadPage(params)).page} />;
}
