import { redirect } from "next/navigation";

import admin from "@/components/admin/admin.module.css";
import { Pager } from "@/components/admin/DataTable";
import { SelectField, toOptions } from "@/components/admin/fields";
import { FilterForm } from "@/components/admin/FilterForm";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Panel, type Tone } from "@/components/admin/Panel";
import styles from "@/components/content-desk/desk.module.css";
import { contentHome, contentPaths } from "@/content/cms/navigation";
import { messagesPage as page, overview } from "@/content/cms/pages";
import { filterHref, readFilterValues, type FilterFields } from "@/lib/admin/filters";
import type { SearchParams } from "@/lib/catalog/query";
import { shortDateTime } from "@/lib/format";
import { requireContentRights } from "@/server/content/access";
import { moveMessageAction } from "@/server/content/actions";
import { getContactMessages, type MessageState } from "@/server/content/messages";

export const metadata = { title: page.seoTitle };

const tones: Record<MessageState, Tone> = { new: "calm", reviewing: "wait", resolved: "good", archived: "plain" };

const fields = {
  durum: { type: "choice", label: page.filter.label, all: page.filter.all, options: page.states },
} satisfies FilterFields;

export default async function MessagesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { canPublish } = await requireContentRights(contentPaths.messages);
  if (!canPublish) redirect(contentHome);
  const { values, page: pageNumber } = readFilterValues(fields, await searchParams);
  const list = await getContactMessages(pageNumber, values.durum);

  return (
    <>
      <PageHeading {...page} />
      <Panel title={values.durum ? page.states[values.durum] : page.filter.all} count={list.total}>
        <FilterForm action={contentPaths.messages} fields={fields} values={values} />
        {list.rows.length === 0 ? <p className={admin.empty}>{page.empty}</p> : null}
        <ul className={styles.messages}>
          {list.rows.map(({ id, name, email, subject, message, state, createdAt, managedAt, managedBy }) => (
            <li key={id}>
              <header>
                <div>
                  <strong>{subject || page.noSubject}</strong>
                  <small>
                    {name} · {email} · {shortDateTime(createdAt)}
                  </small>
                </div>
                <Badge tone={tones[state]}>{page.states[state]}</Badge>
              </header>
              <p className={admin.text}>{message}</p>
              {managedAt ? (
                <p className={admin.small}>{page.handled(managedBy ?? overview.unknown, shortDateTime(managedAt))}</p>
              ) : null}
              <footer>
                <a className={admin.button} href={`mailto:${email}?subject=${encodeURIComponent(`Yanıt: ${subject}`)}`}>
                  {page.reply}
                </a>
                <InlineForm action={moveMessageAction} submit={page.submit}>
                  <input type="hidden" name="message" value={id} />
                  <SelectField label={page.move} name="state" options={toOptions(page.states)} defaultValue={state} />
                </InlineForm>
              </footer>
            </li>
          ))}
        </ul>
        <Pager list={list} noun={page.noun} hrefOf={(number) => filterHref(contentPaths.messages, values, number)} />
      </Panel>
    </>
  );
}
