import Link from "next/link";

import admin from "@/components/admin/admin.module.css";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Panel } from "@/components/admin/Panel";
import styles from "@/components/content-desk/desk.module.css";
import { contentPaths, textPath } from "@/content/cms/navigation";
import { textList as page } from "@/content/cms/texts";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { excerpt, shortDate, shortDateTime } from "@/lib/format";
import { requireContentRights } from "@/server/content/access";
import {
  getTextStates,
  groupNames,
  searchTexts,
  textEntries,
  type TextEntry,
  type TextState,
} from "@/server/content/text-list";

export const metadata = { title: page.seoTitle };

function StateBadges({ state }: { state: TextState | undefined }) {
  if (!state) return null;
  return (
    <>
      {state.publishedAt ? <Badge tone="good">{page.published(shortDate(state.publishedAt))}</Badge> : null}
      {state.publishAt ? (
        <Badge tone="calm">{page.scheduled(shortDateTime(state.publishAt))}</Badge>
      ) : state.draftAt ? (
        <Badge tone="wait">{page.draft}</Badge>
      ) : null}
    </>
  );
}

type TextRowProps = { entry: TextEntry; state: TextState | undefined; found?: string; query?: string };

const TextRow = ({ entry, state, found, query }: TextRowProps) => (
  <li>
    <Link href={textPath(entry.id) + (query ? `?arama=${encodeURIComponent(query)}` : "")}>
      <strong>{entry.label}</strong>
      <span>{found ? excerpt(found, 160, "") : entry.path}</span>
    </Link>
    <StateBadges state={state} />
  </li>
);

export default async function TextsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireContentRights(contentPaths.texts);
  const query = textParam((await searchParams).arama, 100);
  const states = await getTextStates();
  const results = query ? await searchTexts(query) : null;

  return (
    <>
      <PageHeading {...page}>{query ? <Link href={contentPaths.texts}>{page.clear}</Link> : null}</PageHeading>
      {query && results ? (
        <Panel title={page.results(results.length, query)}>
          {results.length > 0 ? (
            <ul className={styles.texts}>
              {results.map(({ found, ...entry }) => (
                <TextRow key={entry.id} entry={entry} state={states.get(entry.id)} found={found} query={query} />
              ))}
            </ul>
          ) : (
            <p className={admin.empty}>{page.nothing}</p>
          )}
        </Panel>
      ) : (
        Object.entries(groupNames).map(([group, name]) => {
          const entries = textEntries.filter((entry) => entry.group === group);
          return entries.length > 0 ? (
            <Panel key={group} id={group} title={name} count={entries.length}>
              <ul className={styles.texts}>
                {entries.map((entry) => (
                  <TextRow key={entry.id} entry={entry} state={states.get(entry.id)} />
                ))}
              </ul>
            </Panel>
          ) : null;
        })
      )}
    </>
  );
}
