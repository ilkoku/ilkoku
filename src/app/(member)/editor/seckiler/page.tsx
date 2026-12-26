import Link from "next/link";

import night from "@/components/account/night.module.css";
import cards from "@/components/editor/work-card.module.css";
import { FilterDesk } from "@/components/reader/FilterDesk";
import { ListResults } from "@/components/reader/ListResults";
import desk from "@/components/writer/desk.module.css";
import { WriterHero } from "@/components/writer/WriterHero";
import { editorSelectionsPage as page, workCard } from "@/content/editor";
import type { SearchParams } from "@/lib/catalog/query";
import { stateOf } from "@/lib/editor/work-state";
import { listHref, readListFilters } from "@/lib/reader/filters";
import { withReturnPath } from "@/lib/return-path";
import { requireEditor } from "@/server/editor/access";
import { getSelections } from "@/server/editor/works";
import { pageSize } from "@/server/reader/works";

export const metadata = { title: page.seoTitle };

export default async function EditorSelectionsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { user, age } = await requireEditor(page.path);
  const filters = readListFilters(await searchParams, page, age.canReadAdult);
  const results = await getSelections({ id: user.id, ...age }, filters);

  return (
    <>
      <WriterHero eyebrow={page.eyebrow} title={page.title} text={page.text} isPlain />
      <FilterDesk page={page} filters={filters} canReadAdult={age.canReadAdult} />
      <ListResults page={page} filters={filters} results={results} pageSize={pageSize}>
        <ul className={cards.selections}>
          {results.items.map((work) => (
            <li key={work.id}>
              <p className={night.eyebrow}>{stateOf(work).badge}</p>
              <h2>{work.title}</h2>
              <p>{work.author.name}</p>
              <Link className={desk.outline} href={withReturnPath(`/kitap/${work.slug}`, listHref(page, filters))}>
                {workCard.view}
              </Link>
            </li>
          ))}
        </ul>
      </ListResults>
    </>
  );
}
