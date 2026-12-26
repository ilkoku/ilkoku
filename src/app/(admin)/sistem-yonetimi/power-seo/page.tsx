import { PageHeading } from "@/components/admin/PageHeading";
import { Notice } from "@/components/admin/Panel";
import { SeoScan } from "@/components/admin/SeoScan";
import { closedSite, scanPage as page, seoPaths } from "@/content/admin/seo";
import { requireAdmin } from "@/server/admin/access";
import { getPublicPages } from "@/server/site/public-pages";

export const metadata = { title: page.seoTitle };

export default async function SeoPage() {
  await requireAdmin(seoPaths.scan);
  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={page.title} text={page.text} />
      {process.env.NEXT_PUBLIC_NOINDEX === "1" ? <Notice {...closedSite} tone="wait" /> : null}
      <SeoScan paths={(await getPublicPages()).map(({ path }) => path)} />
    </>
  );
}
