import type { ReactNode } from "react";

import { exportPath, exportTexts, type ExportName } from "@/content/admin/exports";
import { filterHref, type AdminPage, type FilterFields, type FilterValues } from "@/lib/admin/filters";

import { DataTable, Pager, type Column } from "./DataTable";
import { FilterForm } from "./FilterForm";
import { PageHeading } from "./PageHeading";
import { Metrics, Panel, type Metric } from "./Panel";

type ListTexts = { eyebrow: string; title: string; text: string; list: { title: string; noun: string; empty: string } };

type ListPageProps<Row, Fields extends FilterFields> = {
  path: string;
  page: ListTexts;
  metrics?: Metric[];
  /** Süzgeci olmayan listede boş kalır. */
  filters?: { fields: Fields; values: FilterValues<Fields> };
  list: AdminPage<Row>;
  columns: Column<Row>[];
  /** Verilirse süzülmüş liste tablo dosyası olarak indirilebilir. */
  exportName?: ExportName;
  /** Başlığın yanındaki bağlantılar. */
  links?: ReactNode;
  /** Listenin üstündeki açıklama ya da form. */
  children?: ReactNode;
};

/** Başlık, sayılar, süzgeç ve sayfalı tablodan oluşan yönetim sayfası. */
export function ListPage<Row extends { id: string }, Fields extends FilterFields>({
  path,
  page,
  metrics,
  filters,
  list,
  columns,
  exportName,
  links,
  children,
}: ListPageProps<Row, Fields>) {
  const { title, noun, empty } = page.list;
  const isFiltered = Object.values(filters?.values ?? {}).some(Boolean);
  return (
    <>
      <PageHeading eyebrow={page.eyebrow} title={page.title} text={page.text}>
        {links}
      </PageHeading>
      {metrics ? <Metrics items={metrics} /> : null}
      {children}
      <Panel
        title={title}
        count={`${list.total.toLocaleString("tr-TR")} ${noun}`}
        action={
          exportName && list.total > 0 ? (
            // Dosya bağlantısı önceden getirilmez, sayfa geçişi de sayılmaz.
            <a href={filterHref(`${exportPath}/${exportName}`, filters?.values ?? {})} download>
              {exportTexts.label}
            </a>
          ) : null
        }
      >
        {filters ? <FilterForm action={path} {...filters} /> : null}
        <DataTable label={title} columns={columns} rows={list.rows} empty={isFiltered ? empty : "Henüz kayıt yok."} />
        <Pager list={list} noun={noun} hrefOf={(number) => filterHref(path, filters?.values ?? {}, number)} />
      </Panel>
    </>
  );
}
