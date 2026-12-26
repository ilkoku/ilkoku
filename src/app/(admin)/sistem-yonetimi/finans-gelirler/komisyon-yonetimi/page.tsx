import Link from "next/link";
import { notFound } from "next/navigation";

import styles from "@/components/admin/admin.module.css";
import { DataTable, Entry, type Column } from "@/components/admin/DataTable";
import { rateText, rateWriterColumns } from "@/components/admin/FinanceLists";
import { InlineForm } from "@/components/admin/InlineForm";
import { ListPage } from "@/components/admin/ListPage";
import { PageHeading } from "@/components/admin/PageHeading";
import { Notice, Panel } from "@/components/admin/Panel";
import { financePaths, ratesPage as page, writerFilters } from "@/content/admin/finance";
import { readFilterValues } from "@/lib/admin/filters";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { priceInput, rate } from "@/lib/commerce/money";
import { shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { resetRateAction, saveRateAction } from "@/server/admin/finance-actions";
import { getWriterRates, getWriters, type RateScope } from "@/server/admin/writer-finance";
import { authorName } from "@/server/reader/visible";

export const metadata = { title: page.seoTitle };

type WriterRates = NonNullable<Awaited<ReturnType<typeof getWriterRates>>>;
type RateFormsProps = { scope: RateScope; current: WriterRates["rate"]; isOwn: boolean };

/** Oran kaydetme formu; bu kapsamda özel oran varsa kaldırma düğmesi de çıkar. */
const RateForms = ({ scope, current, isOwn }: RateFormsProps) => (
  <div className={styles.stack}>
    <InlineForm action={saveRateAction.bind(null, scope)} submit={page.save}>
      <input
        name="rate"
        inputMode="decimal"
        maxLength={5}
        size={6}
        defaultValue={priceInput(current.points)}
        aria-label={page.rate}
        required
      />
    </InlineForm>
    {isOwn ? <InlineForm action={resetRateAction.bind(null, scope)} submit={page.reset} /> : null}
  </div>
);

const historyColumns: Column<WriterRates["history"][number]>[] = [
  { title: "Tarih", cell: ({ createdAt }) => shortDateTime(createdAt) },
  { title: "Kapsam", cell: ({ work }) => work?.title ?? "Yazarın bütün eserleri" },
  {
    title: "Karar",
    cell: ({ active, rateBps }) => (active ? <Entry title={rate(rateBps)} notes={[page.set]} /> : page.removed),
  },
  { title: "Yönetici", cell: ({ actor }) => <Entry title={authorName(actor)} notes={[actor.publicId]} /> },
];

function WriterRatesPage({ writer }: { writer: WriterRates }) {
  const { id: authorId, works } = writer;
  const isActive = writer.status === "active";
  const workColumns: Column<WriterRates["works"][number]>[] = [
    { title: "Eser", cell: ({ title, publicId }) => <Entry title={title} notes={[publicId]} /> },
    { title: "Geçerli oran", cell: (work) => rateText(work.rate) },
    {
      title: "Değiştir",
      cell: (work) =>
        isActive ? (
          <RateForms scope={{ authorId, workId: work.id }} current={work.rate} isOwn={work.rate.source === "work"} />
        ) : (
          "—"
        ),
    },
  ];

  return (
    <>
      <PageHeading eyebrow={page.title} title={authorName(writer)} text={rateText(writer.rate)}>
        <Link href={financePaths.rates}>{page.back}</Link>
      </PageHeading>
      <Panel title={page.author}>
        {isActive ? (
          <RateForms scope={{ authorId, workId: null }} current={writer.rate} isOwn={writer.rate.source === "author"} />
        ) : (
          <p className={styles.text}>{page.passive}</p>
        )}
      </Panel>
      <Panel title={page.works} count={works.length}>
        <DataTable label={page.works} columns={workColumns} rows={works} empty={page.worksEmpty} />
      </Panel>
      <Panel title={page.history}>
        <DataTable label={page.history} columns={historyColumns} rows={writer.history} empty={page.historyEmpty} />
      </Panel>
    </>
  );
}

export default async function CommissionRatesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(financePaths.rates);
  const query = await searchParams;
  const publicId = textParam(query.yazar, 24);
  if (publicId) {
    const writer = await getWriterRates(publicId);
    return writer ? <WriterRatesPage writer={writer} /> : notFound();
  }

  const { values, page: number } = readFilterValues(writerFilters, query);
  return (
    <ListPage
      path={financePaths.rates}
      page={page}
      filters={{ fields: writerFilters, values }}
      list={await getWriters(values, number)}
      columns={rateWriterColumns}
    >
      <Notice {...page.priority} />
    </ListPage>
  );
}
