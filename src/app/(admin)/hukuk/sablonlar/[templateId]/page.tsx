import Link from "next/link";
import { notFound } from "next/navigation";

import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import request from "@/components/admin/request.module.css";
import { TemplateFields } from "@/components/admin/TemplateFields";
import { SourceStage, TemplateApproval, TemplateStage } from "@/components/admin/TemplateStage";
import { contractPaths, templatePage as page, versionText } from "@/content/admin/contracts";
import { requireAdmin } from "@/server/admin/access";
import { updateTemplateAction } from "@/server/admin/contract-actions";
import { getTemplate } from "@/server/admin/contract-templates";
import { idField } from "@/server/form";

export const metadata = { title: page.seoTitle };

export default async function TemplatePage({ params }: { params: Promise<{ templateId: string }> }) {
  const { templateId } = await params;
  await requireAdmin(`${contractPaths.templates}/${templateId}`);
  const template = idField.safeParse(templateId).success ? await getTemplate(templateId) : null;
  if (!template) notFound();

  const { id, code, version, title } = template;
  const isSource = template.lifecycleStatus === "soft";
  const { edit } = page.form;

  return (
    <>
      <PageHeading
        eyebrow={isSource ? page.source.eyebrow : page.eyebrow}
        title={title}
        text={`${code} · ${versionText(version)}`}
      >
        <Link href={isSource ? contractPaths.sources : contractPaths.templates}>
          {isSource ? page.backToSources : page.back}
        </Link>
      </PageHeading>
      {isSource ? (
        <SourceStage {...template} />
      ) : (
        <>
          <TemplateStage {...template} />
          <TemplateApproval {...template} />
        </>
      )}
      <Panel eyebrow={edit.eyebrow} title={edit.title}>
        <div className={request.fields}>
          <InlineForm
            action={updateTemplateAction.bind(null, id, version)}
            submit={edit.submit}
            tone="primary"
            question={template.lifecycleStatus === "active" ? edit.question : undefined}
          >
            <TemplateFields {...template} />
          </InlineForm>
        </div>
      </Panel>
    </>
  );
}
