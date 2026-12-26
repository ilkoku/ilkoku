import Form from "next/form";

import styles from "@/components/admin/admin.module.css";
import { TextField } from "@/components/admin/fields";
import request from "@/components/admin/request.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Facts, Panel } from "@/components/admin/Panel";
import { ProblemList } from "@/components/admin/ProblemList";
import { pageAudit as page, seoPaths } from "@/content/admin/seo";
import { siteUrl } from "@/lib/brand";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import { inspectPage } from "@/server/admin/seo";
import { sitePath } from "@/server/admin/seo-path";

export const metadata = { title: page.seoTitle };

async function Audit({ path }: { path: string }) {
  const { status, title, description, canonical, headings, imageCount, links, dataTypes, problems } =
    await inspectPage(path);
  const { facts } = page;
  return (
    <div className={styles.columns}>
      <Panel title={page.problems.title} count={problems.length}>
        {problems.length > 0 ? <ProblemList problems={problems} /> : <p className={styles.empty}>{page.problems.empty}</p>}
      </Panel>
      <Panel title={page.preview}>
        <div className={styles.snippet}>
          {siteUrl + path}
          <strong>{title || "—"}</strong>
          {description || "—"}
        </div>
      </Panel>
      <Panel title={page.details}>
        <Facts
          items={[
            { label: facts.status, value: status ?? facts.noAnswer },
            { label: facts.canonical, value: canonical },
            { label: facts.heading, value: headings.join(", ") },
            { label: facts.images, value: imageCount },
            { label: facts.links, value: links.length },
            { label: facts.data, value: dataTypes.join(", ") },
          ]}
        />
      </Panel>
    </div>
  );
}

export default async function PageAudit({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(seoPaths.page);
  const asked = textParam((await searchParams).yol, 500);
  const path = sitePath.safeParse(asked);
  const { form } = page;

  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={page.title} text={page.text} />
      <Panel title={form.title}>
        <div className={request.fields}>
          <Form action={seoPaths.page}>
            <TextField name="yol" label={form.label} hint={form.hint} defaultValue={asked} required maxLength={500} isWide />
            <button type="submit" className={`${styles.button} ${styles.primary}`}>
              {form.submit}
            </button>
            {asked && !path.success ? (
              <p className={styles.result} data-status="error" role="alert">
                {page.invalid}
              </p>
            ) : null}
          </Form>
        </div>
      </Panel>
      {path.success ? <Audit path={path.data} /> : null}
    </>
  );
}
