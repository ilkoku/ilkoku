"use client";

import { useRef, useState } from "react";

import { scanPage as page } from "@/content/admin/seo";
import {
  batchSize,
  chunk,
  hasError,
  outsideTargets,
  sharedTitles,
  unlinkedPages,
  type BrokenLink,
  type SeoPage,
} from "@/lib/admin/seo";
import { toCsv } from "@/lib/csv";
import { checkLinksAction, inspectPagesAction } from "@/server/admin/seo-actions";

import styles from "./admin.module.css";
import { Entry } from "./DataTable";
import { Metrics, Panel } from "./Panel";
import { ProblemList, problemText } from "./ProblemList";
import { RecordList } from "./RecordList";

type Progress = { step: keyof typeof page.steps; done: number; total: number };
type Report = { pages: SeoPage[]; broken: BrokenLink[] };

const isBroken = (status: number | null) => status === null || status === 404 || status === 410 || status >= 500;

function download(report: Report) {
  const rows = [
    page.csv,
    ...report.pages.flatMap(({ path, title, problems }) => problems.map((problem) => [path, title, problemText(problem)])),
    ...report.broken.map(({ path, status, sources }) => [
      path,
      sources.join(", "),
      `${page.broken.title}: ${status ?? page.broken.noAnswer}`,
    ]),
  ];
  const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: "ilkoku-seo-raporu.csv" });
  link.click();
  URL.revokeObjectURL(url);
}

/** Adresleri küçük parçalar halinde sırayla tarar; sonuç yalnız bu sayfada durur. */
export function SeoScan({ paths }: { paths: string[] }) {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const isStopped = useRef(false);

  async function runInBatches<Result>(step: Progress["step"], all: string[], run: (batch: string[]) => Promise<Result[]>) {
    const results: Result[] = [];
    for (const batch of chunk(all, batchSize)) {
      if (isStopped.current) return null;
      setProgress({ step, done: results.length, total: all.length });
      results.push(...(await run(batch)));
    }
    return results;
  }

  async function scan() {
    isStopped.current = false;
    setHasFailed(false);
    setReport(null);
    try {
      const pages = await runInBatches("pages", paths, inspectPagesAction);
      if (!pages) return;
      const targets = outsideTargets(pages);
      const checks = await runInBatches("links", [...targets.keys()], checkLinksAction);
      if (!checks) return;
      const broken = checks
        .filter(({ status }) => isBroken(status))
        .map((check) => ({ ...check, sources: targets.get(check.path) ?? [] }));
      setReport({ pages, broken });
    } catch {
      setHasFailed(true);
    } finally {
      setProgress(null);
    }
  }

  return (
    <>
      <Panel title={page.panel}>
        <p className={styles.text}>{page.note}</p>
        {progress ? (
          <>
            <p className={styles.text} role="status">
              {page.steps[progress.step]}: {progress.done} / {progress.total}
            </p>
            <progress className={styles.progress} aria-label={page.progress} value={progress.done} max={progress.total} />
            <button type="button" className={styles.button} onClick={() => (isStopped.current = true)}>
              {page.stop}
            </button>
          </>
        ) : (
          <div className={styles.row}>
            <button type="button" className={`${styles.button} ${styles.primary}`} onClick={scan}>
              {report ? page.again : page.start(paths.length)}
            </button>
            {report ? (
              <button type="button" className={styles.button} onClick={() => download(report)}>
                {page.download}
              </button>
            ) : null}
          </div>
        )}
        {hasFailed ? (
          <p className={styles.result} data-status="error" role="alert">
            {page.failed}
          </p>
        ) : null}
      </Panel>
      {report ? <ScanReport {...report} /> : null}
    </>
  );
}

function ScanReport({ pages, broken }: Report) {
  const errors = pages.filter(hasError);
  const advice = pages.filter((item) => item.problems.length > 0 && !hasError(item));
  const unlinked = unlinkedPages(pages);
  const { metrics } = page;

  return (
    <>
      <Metrics
        items={[
          { label: metrics.pages, value: pages.length },
          { label: metrics.errors, value: errors.length },
          { label: metrics.broken, value: broken.length },
          { label: metrics.unlinked, value: unlinked.length },
        ]}
      />
      {[
        { ...page.errors, rows: errors },
        { ...page.advice, rows: advice },
      ].map(({ title, empty, rows }) => (
        <Panel key={title} title={title} count={rows.length}>
          <RecordList rows={rows.map((row) => ({ ...row, id: row.path }))} empty={empty}>
            {({ path, title: name, problems }) => (
              <>
                <Entry title={path} href={path} notes={[name]} />
                <ProblemList problems={problems} />
              </>
            )}
          </RecordList>
        </Panel>
      ))}
      <Panel title={page.broken.title} count={broken.length}>
        <RecordList rows={broken.map((row) => ({ ...row, id: row.path }))} empty={page.broken.empty}>
          {({ path, status, sources }) => (
            <Entry
              title={`${path} (${status ?? page.broken.noAnswer})`}
              notes={[`${page.broken.sources}: ${sources.slice(0, 5).join(", ")}${sources.length > 5 ? "…" : ""}`]}
            />
          )}
        </RecordList>
      </Panel>
      <div className={styles.columns}>
        <Panel title={page.unlinked.title} count={unlinked.length}>
          <RecordList rows={unlinked.map((row) => ({ ...row, id: row.path }))} empty={page.unlinked.empty}>
            {({ path, title }) => <Entry title={path} href={path} notes={[title]} />}
          </RecordList>
        </Panel>
        <Panel title={page.titles.title} count={sharedTitles(pages).length}>
          <RecordList rows={sharedTitles(pages).map(([title, group]) => ({ id: title, group }))} empty={page.titles.empty}>
            {({ id, group }) => <Entry title={id} notes={group.map(({ path }) => path)} />}
          </RecordList>
        </Panel>
      </div>
    </>
  );
}
