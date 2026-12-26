import Link from "next/link";

import { TextField } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import request from "@/components/admin/request.module.css";
import { TemplateFields } from "@/components/admin/TemplateFields";
import { contractPaths, templatePage as page } from "@/content/admin/contracts";
import { requireAdmin } from "@/server/admin/access";
import { createTemplateAction } from "@/server/admin/contract-actions";

export const metadata = { title: page.seoTitle };

export default async function NewTemplatePage() {
  await requireAdmin(contractPaths.newTemplate);
  const { form } = page;

  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={form.create.title}>
        <Link href={contractPaths.templates}>{page.back}</Link>
      </PageHeading>
      <Panel title={form.create.eyebrow}>
        <div className={request.fields}>
          <InlineForm action={createTemplateAction} submit={form.create.submit} tone="primary">
            <TextField
              label={form.code}
              hint={form.codeHint}
              name="code"
              pattern="[A-Z][A-Z0-9_]{2,119}"
              title={form.codeHint}
              maxLength={120}
              placeholder="YAZAR_YENI_SOZLESME"
              required
            />
            <TemplateFields />
          </InlineForm>
        </div>
      </Panel>
    </>
  );
}
