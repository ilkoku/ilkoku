import Link from "next/link";

import admin from "@/components/admin/admin.module.css";
import { DataTable, Entry, type Column } from "@/components/admin/DataTable";
import { NoteField, SelectField, TextField, toOptions } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Notice as Info, Panel, type Tone } from "@/components/admin/Panel";
import request from "@/components/admin/request.module.css";
import { contentPaths } from "@/content/cms/navigation";
import { noticesPage as page } from "@/content/cms/pages";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { dateTimeInput, shortDateTime } from "@/lib/format";
import { requireContentRights } from "@/server/content/access";
import { archiveNoticeAction, deleteNoticeAction, saveNoticeAction } from "@/server/content/actions";
import { getNotices, type Notice, type NoticeState } from "@/server/content/notices";

export const metadata = { title: page.seoTitle };

const tones: Record<NoticeState, Tone> = {
  draft: "wait",
  waiting: "calm",
  live: "good",
  crowded: "wait",
  ended: "plain",
  archived: "plain",
};

const { fields } = page;

const NoticeForm = ({ notice }: { notice?: Notice }) => (
  <div className={request.fields}>
    <InlineForm key={notice?.id} action={saveNoticeAction} submit={page.submit} tone="primary" resetOnSuccess={!notice}>
      <input type="hidden" name="id" value={notice?.id ?? ""} />
      <TextField label={fields.title} name="title" defaultValue={notice?.title} maxLength={180} required isWide />
      <NoteField label={fields.body} name="body" defaultValue={notice?.body} maxLength={1200} required />
      <SelectField
        label={fields.audience}
        name="audience"
        options={toOptions(page.audiences)}
        defaultValue={notice?.audience}
      />
      <SelectField label={fields.level} name="level" options={toOptions(page.levels)} defaultValue={notice?.level} />
      <TextField
        label={fields.startsAt}
        hint={page.timeHint}
        name="startsAt"
        type="datetime-local"
        defaultValue={notice?.startsAt ? dateTimeInput(notice.startsAt) : ""}
      />
      <TextField
        label={fields.endsAt}
        hint={page.timeHint}
        name="endsAt"
        type="datetime-local"
        defaultValue={notice?.endsAt ? dateTimeInput(notice.endsAt) : ""}
      />
      <SelectField
        label={fields.status}
        name="status"
        options={toOptions(page.statuses)}
        defaultValue={notice?.status === "published" ? "published" : "draft"}
      />
    </InlineForm>
  </div>
);

const editHref = (id: string) => `${contentPaths.notices}?duzenle=${id}`;

export default async function NoticesPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { canPublish } = await requireContentRights(contentPaths.notices);
  const editedId = textParam((await searchParams).duzenle, 60);
  const notices = await getNotices();
  const edited = notices.find(({ id }) => id === editedId);

  const columns: Column<Notice>[] = [
    { title: page.columns.notice, cell: ({ title, body }) => <Entry title={title} notes={[body]} /> },
    { title: page.columns.audience, cell: ({ audience }) => page.audiences[audience] },
    { title: page.columns.state, cell: ({ state }) => <Badge tone={tones[state]}>{page.states[state]}</Badge> },
    {
      title: page.columns.dates,
      cell: ({ startsAt, endsAt }) => (
        <Entry
          title={startsAt ? page.from(shortDateTime(startsAt)) : "—"}
          notes={[endsAt && page.to(shortDateTime(endsAt))]}
        />
      ),
    },
    {
      title: page.columns.action,
      cell: ({ id, state }) =>
        canPublish ? (
          <>
            <Link className={admin.link} href={editHref(id)}>
              {page.openAction}
            </Link>
            {state === "archived" ? null : (
              <InlineForm action={archiveNoticeAction} submit={page.archive}>
                <input type="hidden" name="notice" value={id} />
              </InlineForm>
            )}
            {state === "archived" || state === "draft" ? (
              <InlineForm action={deleteNoticeAction} submit={page.remove} question={page.removeQuestion} tone="danger">
                <input type="hidden" name="notice" value={id} />
              </InlineForm>
            ) : null}
          </>
        ) : null,
    },
  ];

  return (
    <>
      <PageHeading {...page}>{edited ? <Link href={contentPaths.notices}>{page.cancel}</Link> : null}</PageHeading>
      {canPublish ? (
        <Panel title={edited ? page.edit : page.create}>
          <NoticeForm notice={edited} />
        </Panel>
      ) : (
        <Info text={page.noPublish} />
      )}
      <Panel title={page.list} count={notices.length}>
        <DataTable label={page.list} columns={columns} rows={notices} empty={page.empty} />
      </Panel>
    </>
  );
}
