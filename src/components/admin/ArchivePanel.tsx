import type { ReactNode } from "react";

import type { ArchivedKind } from "@/lib/admin/records";
import { restoreRecordAction } from "@/server/admin/actions";

import styles from "./admin.module.css";
import { InlineForm } from "./InlineForm";
import { Panel } from "./Panel";
import { RecordList } from "./RecordList";

type ArchivePanelProps<Row> = {
  kind: ArchivedKind;
  texts: { eyebrow: string; title: string; empty: string; restore: string; note?: string };
  rows: Row[];
  children: (row: Row) => ReactNode;
};

/** Arşivin bir bölümü; her kaydın altında geri alma düğmesi durur. */
export const ArchivePanel = <Row extends { id: string }>({ kind, texts, rows, children }: ArchivePanelProps<Row>) => (
  <Panel eyebrow={texts.eyebrow} title={texts.title} count={rows.length}>
    {texts.note && rows.length > 0 ? <p className={styles.text}>{texts.note}</p> : null}
    <RecordList rows={rows} empty={texts.empty}>
      {(row) => (
        <>
          {children(row)}
          <InlineForm action={restoreRecordAction.bind(null, kind, row.id)} submit={texts.restore} />
        </>
      )}
    </RecordList>
  </Panel>
);
