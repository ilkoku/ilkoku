import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import admin from "@/components/admin/admin.module.css";
import { Confirmation } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Panel } from "@/components/admin/Panel";
import styles from "@/components/content-desk/desk.module.css";
import { TextEditor } from "@/components/content-desk/TextEditor";
import { contentPaths, textPath } from "@/content/cms/navigation";
import { overview } from "@/content/cms/pages";
import { editor, editorSide as side } from "@/content/cms/texts";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { shortDateTime } from "@/lib/format";
import { requireContentRights } from "@/server/content/access";
import { getTextRecord } from "@/server/content/history";
import { getLibraryImages } from "@/server/content/library";
import { getEditedValue, getVersion, isCustomPage } from "@/server/content/publish";
import {
  deletePageAction,
  discardDraftAction,
  restoreOriginalAction,
  restoreRevisionAction,
  unpublishPageAction,
} from "@/server/content/text-actions";
import { findText, getTextStates, groupNames, hasRichText } from "@/server/content/text-list";

type PageProps = { params: Promise<{ id: string }>; searchParams: Promise<SearchParams> };

const loadText = cache(async (params: PageProps["params"]) => findText(decodeURIComponent((await params).id)));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const text = await loadText(params);
  return { title: `${text?.label ?? editor.eyebrow} | İçerik` };
}

export default async function TextPage({ params, searchParams }: PageProps) {
  const { canPublish } = await requireContentRights(textPath(decodeURIComponent((await params).id)));
  const text = await loadText(params);
  if (!text) notFound();

  const { id, label, group, path, original, sample } = text;
  const isCustom = isCustomPage(id);
  const seen = await getVersion(id);
  const saved = await getEditedValue(text);
  const record = await getTextRecord(id);
  const state = (await getTextStates()).get(id);
  const publishedAt = state?.publishedAt ?? null;
  const isPublished = publishedAt !== null;
  const revisions = record?.revisions ?? [];
  const target = <input type="hidden" name="text" value={id} />;

  return (
    <>
      <PageHeading eyebrow={groupNames[group]} title={label}>
        <Link href={isCustom ? contentPaths.pages : contentPaths.texts}>{isCustom ? editor.backToPages : editor.back}</Link>
        {!isCustom || isPublished ? (
          <a href={path} target="_blank">
            {editor.open}
          </a>
        ) : null}
      </PageHeading>
      <div className={styles.columns}>
        <TextEditor
          textId={id}
          seen={seen}
          saved={saved}
          original={isCustom ? undefined : original}
          sample={sample}
          images={await getLibraryImages()}
          canPublish={canPublish}
          hasRichText={hasRichText(id)}
          query={textParam((await searchParams).arama, 100) ?? ""}
        />

        <aside className={styles.side}>
          <Panel title={side.state}>
            <p className={admin.text}>
              {publishedAt
                ? side.published(shortDateTime(publishedAt))
                : isCustom
                  ? side.notPublished
                  : side.original}
            </p>
            {state?.publishAt ? (
              <p className={admin.text}>{side.scheduled(shortDateTime(state.publishAt))}</p>
            ) : state?.draftAt ? (
              <p className={admin.text}>{side.draft(state.draftBy ?? overview.unknown, shortDateTime(state.draftAt))}</p>
            ) : null}
            {canPublish ? null : <p className={admin.text}>{side.noPublish}</p>}
          </Panel>

          <Panel title={side.history} count={revisions.length}>
            {revisions.length === 0 ? <p className={admin.empty}>{side.noHistory}</p> : null}
            <ul className={styles.revisions}>
              {revisions.map((revision) => (
                <li key={revision.id}>
                  <p>
                    <strong>{side.version(revision.version)}</strong>
                    <small>
                      {shortDateTime(revision.createdAt)} · {revision.createdBy?.fullName ?? overview.unknown}
                    </small>
                  </p>
                  <InlineForm action={restoreRevisionAction} submit={side.restore}>
                    <input type="hidden" name="revision" value={revision.id} />
                  </InlineForm>
                </li>
              ))}
            </ul>
          </Panel>

          {state?.draftAt && (!isCustom || revisions.length > 0) ? (
            <Panel title={side.discard.title}>
              <InlineForm action={discardDraftAction} submit={side.discard.submit} tone="danger">
                {target}
                <Confirmation>{side.discard.confirm}</Confirmation>
              </InlineForm>
            </Panel>
          ) : null}

          {!isCustom && isPublished ? (
            <Panel title={side.toOriginal.title}>
              <p className={admin.text}>{side.toOriginal.text}</p>
              <InlineForm action={restoreOriginalAction} submit={side.toOriginal.submit}>
                {target}
              </InlineForm>
            </Panel>
          ) : null}

          {isCustom && canPublish ? (
            isPublished ? (
              <Panel title={side.unpublish.title}>
                <p className={admin.text}>{side.unpublish.text}</p>
                <InlineForm action={unpublishPageAction} submit={side.unpublish.submit} tone="danger">
                  {target}
                  <Confirmation>{side.unpublish.confirm}</Confirmation>
                </InlineForm>
              </Panel>
            ) : (
              <Panel title={side.remove.title}>
                <InlineForm action={deletePageAction} submit={side.remove.submit} tone="danger">
                  {target}
                  <Confirmation>{side.remove.confirm}</Confirmation>
                </InlineForm>
              </Panel>
            )
          ) : null}
        </aside>
      </div>
    </>
  );
}
