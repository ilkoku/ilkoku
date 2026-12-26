"use client";

import { AccountForm } from "@/components/account/AccountForm";
import { readingPage } from "@/content/reader";
import { reportReasons } from "@/lib/reading/report-reasons";
import { reportCommentAction } from "@/server/reading/actions";

import styles from "./comment.module.css";

const { report: texts } = readingPage.comments;

/** Yorumun altındaki "Bildir"; neden sorulur, yorum yönetimin önüne düşer. */
export const ReportComment = ({ commentId, name }: { commentId: string; name: string }) => (
  <details className={styles.report}>
    <summary aria-label={`${name} adlı üyenin yorumunu bildir`}>{texts.open}</summary>
    <AccountForm action={reportCommentAction.bind(null, commentId)} submit={texts.submit}>
      <label>
        {texts.reason}
        <select name="reason" defaultValue="" required>
          <option value="" disabled>
            Seç
          </option>
          {Object.entries(reportReasons).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <small>{texts.text}</small>
      </label>
    </AccountForm>
  </details>
);
