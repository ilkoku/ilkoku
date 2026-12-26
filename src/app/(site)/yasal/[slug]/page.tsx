import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LegalDocument } from "@/components/legal/LegalDocument";
import { PreferencesButton } from "@/components/privacy/PreferencesButton";
import { legalContactEmail, legalDocuments } from "@/content/legal";
import { pageMetadata } from "@/lib/metadata";
import { editedText, siteText } from "@/server/content/texts";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => Object.keys(legalDocuments).map((slug) => ({ slug }));

const menu = {
  label: "Yasal sayfalar",
  links: Object.entries(legalDocuments).map(([slug, { menuLabel }]) => ({ href: `/yasal/${slug}`, label: menuLabel })),
};

async function loadDocument(params: Props["params"]) {
  const { slug } = await params;
  const original = legalDocuments[slug];
  if (!original) notFound();
  return { slug, legal: await editedText(`legal:${slug}`, original) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, legal } = await loadDocument(params);
  return pageMetadata({
    title: `${legal.title} | İlkOku`,
    description: legal.seoDescription,
    path: `/yasal/${slug}`,
  });
}

export default async function LegalPage({ params }: Props) {
  const { slug, legal } = await loadDocument(params);
  const { change } = await siteText("consent");

  return (
    <LegalDocument
      path={`/yasal/${slug}`}
      menu={menu}
      eyebrow="İlkOku · Yasal"
      title={legal.title}
      text={legal.description}
      stamp={`Son güncelleme: ${legal.updatedAt}`}
      sections={legal.sections}
      footer={
        <>
          <strong>İletişim</strong>
          <a href={`mailto:${legalContactEmail}`}>{legalContactEmail}</a>
          {slug === "cerez-politikasi" ? <PreferencesButton label={change} /> : null}
        </>
      }
    />
  );
}
