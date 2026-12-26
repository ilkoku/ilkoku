import Form from "next/form";
import Image from "next/image";

import admin from "@/components/admin/admin.module.css";
import { Pager } from "@/components/admin/DataTable";
import { Confirmation, TextField } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Panel } from "@/components/admin/Panel";
import request from "@/components/admin/request.module.css";
import styles from "@/components/content-desk/desk.module.css";
import { contentPaths } from "@/content/cms/navigation";
import { mediaMessages as messages, mediaPage as page } from "@/content/cms/pages";
import { filterHref } from "@/lib/admin/filters";
import { pageParam, textParam, type SearchParams } from "@/lib/catalog/query";
import { requireContentRights } from "@/server/content/access";
import { getLibraryPage, maxImageBytes } from "@/server/content/library";
import { describeImageAction, removeImageAction, uploadImageAction } from "@/server/content/library-actions";

export const metadata = { title: page.seoTitle };

export default async function LibraryPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { canPublish } = await requireContentRights(contentPaths.media);
  const query = await searchParams;
  const search = textParam(query.arama, 100);
  const list = await getLibraryPage(pageParam(query.sayfa), search);

  return (
    <>
      <PageHeading {...page} />
      <Panel title={page.upload.title}>
        <div className={request.fields}>
          <InlineForm
            action={uploadImageAction}
            submit={page.upload.submit}
            tone="primary"
            fileLimit={{ bytes: maxImageBytes, message: messages.size }}
            resetOnSuccess
          >
            <TextField
              label={page.upload.file}
              hint={page.upload.fileHint}
              name="file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              required
            />
            <TextField label={page.upload.name} name="title" maxLength={180} required />
            <TextField label={page.upload.alt} hint={page.upload.altHint} name="altText" maxLength={300} required isWide />
          </InlineForm>
        </div>
      </Panel>
      <Panel title={page.list} count={list.total}>
        <Form action={contentPaths.media} className={admin.filters}>
          <label data-type="search">
            {page.search.label}
            <input type="search" name="arama" defaultValue={search} />
          </label>
          <button type="submit">{page.search.submit}</button>
        </Form>
        {list.rows.length === 0 ? <p className={admin.empty}>{page.empty}</p> : null}
        <ul className={styles.library}>
          {list.rows.map(({ id, title, alt, isUsed }) => (
            <li key={id}>
              <Image src={`/api/media/${id}`} alt="" width={320} height={240} sizes="320px" />
              <strong>{title}</strong>
              <Badge tone={isUsed ? "good" : "plain"}>{isUsed ? page.used : page.unused}</Badge>
              <details className={admin.details}>
                <summary>{page.edit}</summary>
                <InlineForm action={describeImageAction} submit={page.save}>
                  <input type="hidden" name="image" value={id} />
                  <TextField label={page.upload.name} name="title" defaultValue={title} maxLength={180} required />
                  <TextField label={page.upload.alt} name="altText" defaultValue={alt} maxLength={300} required />
                </InlineForm>
                {canPublish && !isUsed ? (
                  <InlineForm action={removeImageAction} submit={page.remove} tone="danger">
                    <input type="hidden" name="image" value={id} />
                    <Confirmation>{page.confirm}</Confirmation>
                  </InlineForm>
                ) : null}
              </details>
            </li>
          ))}
        </ul>
        <Pager list={list} noun={page.noun} hrefOf={(number) => filterHref(contentPaths.media, { arama: search }, number)} />
      </Panel>
    </>
  );
}
