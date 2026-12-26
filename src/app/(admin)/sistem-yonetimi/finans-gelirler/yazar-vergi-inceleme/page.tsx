import Link from "next/link";
import { notFound } from "next/navigation";

import { DataTable, Entry, type Column } from "@/components/admin/DataTable";
import { SelectField, TextField, toOptions } from "@/components/admin/fields";
import { TaxState, taxWriterColumns } from "@/components/admin/FinanceLists";
import { InlineForm } from "@/components/admin/InlineForm";
import { ListPage } from "@/components/admin/ListPage";
import { PageHeading } from "@/components/admin/PageHeading";
import { Facts, Notice, Panel } from "@/components/admin/Panel";
import request from "@/components/admin/request.module.css";
import { financePaths, taxDecision, taxDocument, taxReviewPage as page, writerFilters } from "@/content/admin/finance";
import { invoiceStatus } from "@/content/commerce";
import { readFilterValues } from "@/lib/admin/filters";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { shortDate, shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { recordTaxReviewAction } from "@/server/admin/finance-actions";
import { getWriters, getWriterTaxReview } from "@/server/admin/writer-finance";
import { authorName } from "@/server/reader/visible";

export const metadata = { title: page.seoTitle };

type WriterReview = NonNullable<Awaited<ReturnType<typeof getWriterTaxReview>>>;

const historyColumns: Column<WriterReview["taxReviewsAsWriter"][number]>[] = [
  { title: "Tarih", cell: ({ reviewedAt }) => shortDateTime(reviewedAt) },
  {
    title: "Karar",
    cell: ({ decision, documentKind }) => <Entry title={taxDecision[decision]} notes={[taxDocument[documentKind]]} />,
  },
  { title: "Kanıt referansı", cell: ({ evidenceReference }) => evidenceReference ?? "—" },
  { title: "Geçerlilik bitişi", cell: ({ validUntil }) => (validUntil ? shortDate(validUntil) : "—") },
  { title: "Yönetici", cell: ({ reviewer }) => <Entry title={authorName(reviewer)} notes={[reviewer.publicId]} /> },
];

function ReviewForm({ authorId }: { authorId: string }) {
  const texts = page.form;
  return (
    <div className={request.fields}>
      <InlineForm action={recordTaxReviewAction.bind(null, authorId)} submit={texts.submit} tone="primary" resetOnSuccess>
        <SelectField label={texts.kind} name="documentKind" options={toOptions(taxDocument)} empty="Seçin" required />
        <SelectField label={texts.decision} name="decision" options={toOptions(taxDecision)} empty="Seçin" required />
        <TextField label={texts.reference} hint={texts.referenceHint} name="evidenceReference" maxLength={64} />
        <TextField label={texts.validUntil} hint={texts.validUntilHint} type="date" name="validUntil" />
        <label className={request.confirm}>
          <input type="checkbox" name="confirmation" value="confirmed" />
          {texts.confirm}
        </label>
      </InlineForm>
    </div>
  );
}

function WriterReviewPage({ writer }: { writer: WriterReview }) {
  const { authorBillingProfile: declared, taxReviewsAsWriter: history, current } = writer;
  const { declaration } = page;
  return (
    <>
      <PageHeading eyebrow={page.title} title={authorName(writer)} text={writer.publicId}>
        <Link href={financePaths.taxReview}>{page.back}</Link>
      </PageHeading>
      <Panel title={page.current}>
        <Facts
          items={[
            { label: "Durum", value: <TaxState taxReview={current} /> },
            { label: "Belge türü", value: current.review ? taxDocument[current.review.documentKind] : null },
            {
              label: declaration.title,
              value: declared ? invoiceStatus[declared.invoiceStatus] : declaration.none,
            },
            { label: "Beyandaki unvan", value: declared?.billingName },
          ]}
        />
      </Panel>
      {writer.status === "active" ? (
        <Panel title={page.form.title}>
          <Notice text={page.privacy} tone="wait" />
          <ReviewForm authorId={writer.id} />
        </Panel>
      ) : null}
      <Panel title={page.history} count={history.length}>
        <DataTable label={page.history} columns={historyColumns} rows={history} empty={page.historyEmpty} />
      </Panel>
    </>
  );
}

export default async function TaxReviewPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(financePaths.taxReview);
  const query = await searchParams;
  const publicId = textParam(query.yazar, 24);
  if (publicId) {
    const writer = await getWriterTaxReview(publicId);
    return writer ? <WriterReviewPage writer={writer} /> : notFound();
  }

  const { values, page: number } = readFilterValues(writerFilters, query);
  return (
    <ListPage
      path={financePaths.taxReview}
      page={page}
      filters={{ fields: writerFilters, values }}
      list={await getWriters(values, number)}
      columns={taxWriterColumns}
    >
      <Notice text={page.privacy} />
    </ListPage>
  );
}
