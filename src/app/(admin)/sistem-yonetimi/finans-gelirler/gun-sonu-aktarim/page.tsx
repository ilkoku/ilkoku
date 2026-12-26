import styles from "@/components/admin/admin.module.css";
import { TextField } from "@/components/admin/fields";
import { PageHeading } from "@/components/admin/PageHeading";
import { Notice, Panel } from "@/components/admin/Panel";
import { RecordList } from "@/components/admin/RecordList";
import request from "@/components/admin/request.module.css";
import { dayCloseTables } from "@/content/admin/day-close";
import { dayClosePage as page, financePaths } from "@/content/admin/finance";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { lastClosedDay, startOfDay } from "@/lib/days";
import { shortDate } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";

export const metadata = { title: page.seoTitle };

const files = Object.values(dayCloseTables).map((table) => ({ id: table.file, ...table }));

type Props = { searchParams: Promise<SearchParams> };

export default async function DayClosePage({ searchParams }: Props) {
  await requireAdmin(financePaths.dayClose);
  const day = lastClosedDay(new Date());
  const emptyDay = textParam((await searchParams).bos, 10);
  const isEmpty = /^\d{4}-\d{2}-\d{2}$/.test(emptyDay ?? "");

  return (
    <>
      <PageHeading {...page} />
      <Panel title={page.form.title}>
        {isEmpty && emptyDay ? <Notice text={page.emptyDay(shortDate(startOfDay(emptyDay)))} tone="wait" /> : null}
        <div className={request.fields}>
          <form action={financePaths.dayCloseDownload}>
            <TextField
              label={page.form.day}
              hint={page.form.hint}
              type="date"
              name="gun"
              max={day}
              defaultValue={day}
              required
            />
            <button type="submit" className={`${styles.button} ${styles.primary}`}>
              {page.form.submit}
            </button>
          </form>
        </div>
      </Panel>
      <Notice {...page.notice} />
      <Panel title={page.files.title} count={files.length}>
        <p className={styles.text}>{page.files.text}</p>
        <RecordList rows={files} empty="">
          {({ file, text }) => (
            <>
              <strong className={styles.code}>{file}</strong>
              <p>{text}</p>
            </>
          )}
        </RecordList>
      </Panel>
    </>
  );
}
