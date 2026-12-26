import Link from "next/link";

import styles from "@/components/admin/admin.module.css";
import { DataTable } from "@/components/admin/DataTable";
import { FilterForm } from "@/components/admin/FilterForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import { removableEditors, removablePublishers, removableWorks, removableWriters } from "@/components/admin/RemovalLists";
import { deletionPage as page, removals } from "@/content/admin/archive";
import { adminPaths } from "@/content/admin/navigation";
import { filterHref, readFilterValues, type FilterFields } from "@/lib/admin/filters";
import { removableKinds, type RemovableKind } from "@/lib/admin/records";
import type { SearchParams } from "@/lib/catalog/query";
import { requireAdmin } from "@/server/admin/access";
import {
  countRemovable,
  getRemovableEditors,
  getRemovablePublishers,
  getRemovableWorks,
  getRemovableWriters,
  removalLimit,
} from "@/server/admin/archive";

export const metadata = { title: page.seoTitle };

const fields = { arama: { type: "search", ...page.search } } as const satisfies FilterFields;

async function Records({ kind, query }: { kind: RemovableKind; query: string | undefined }) {
  const list = { label: removals[kind].title, empty: removals[kind].empty };
  if (kind === "eser") return <DataTable {...list} columns={removableWorks} rows={await getRemovableWorks(query)} />;
  if (kind === "editor") return <DataTable {...list} columns={removableEditors} rows={await getRemovableEditors(query)} />;
  if (kind === "yazar") return <DataTable {...list} columns={removableWriters} rows={await getRemovableWriters(query)} />;
  return <DataTable {...list} columns={removablePublishers} rows={await getRemovablePublishers(query)} />;
}

export default async function DeletionPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(adminPaths.deletion);
  const params = await searchParams;
  const { values } = readFilterValues(fields, params);
  const active = removableKinds.find((kind) => kind === params.bolum) ?? "yazar";
  const counts = await countRemovable(values.arama);
  const { eyebrow, title, text } = removals[active];

  return (
    <>
      <PageHeading {...page}>
        <Link href={adminPaths.archive}>{page.archive}</Link>
      </PageHeading>
      <section className={styles.notice} data-tone="good">
        <strong>{page.safety.title}</strong>
        <p>{page.safety.text}</p>
      </section>
      <nav className={styles.tabs} aria-label="Kayıt türü">
        {removableKinds.map((kind) => (
          <Link
            key={kind}
            href={filterHref(adminPaths.deletion, { ...values, bolum: kind })}
            aria-current={kind === active ? "page" : undefined}
          >
            {removals[kind].tab} <b>{counts[kind]}</b>
          </Link>
        ))}
      </nav>
      <Panel eyebrow={eyebrow} title={title} count={counts[active]}>
        <p className={styles.text}>{text}</p>
        <FilterForm action={adminPaths.deletion} fields={fields} values={values} hidden={{ bolum: active }} />
        <Records kind={active} query={values.arama} />
        {counts[active] > removalLimit ? <p className={styles.small}>{page.limit(removalLimit)}</p> : null}
      </Panel>
    </>
  );
}
