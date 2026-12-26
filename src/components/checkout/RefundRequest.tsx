"use client";

import { AccountForm } from "@/components/account/AccountForm";
import { orderPage } from "@/content/checkout";
import type { RefundStatus } from "@/generated/prisma/client";
import { requestRefundAction } from "@/server/commerce/reader-actions";

import styles from "./checkout.module.css";

const { cancel: texts } = orderPage;

type RefundRequestProps = { orderNo: string; request: { status: RefundStatus; date: string } | null };

/** Siparişin iade talebi; talep gönderilmişse yalnız ne durumda olduğu yazar. */
export const RefundRequest = ({ orderNo, request }: RefundRequestProps) => (
  <aside className={styles.refund}>
    <h3>{texts.title}</h3>
    {request ? (
      <p role="status">{request.status === "rejected" ? texts.rejected : texts.sent(request.date)}</p>
    ) : (
      <>
        <p>{texts.text}</p>
        <details>
          <summary>{texts.open}</summary>
          <AccountForm action={requestRefundAction.bind(null, orderNo)} submit={texts.submit}>
            <label>
              {texts.label}
              <textarea name="reason" minLength={3} maxLength={500} rows={4} placeholder={texts.placeholder} required />
            </label>
          </AccountForm>
        </details>
      </>
    )}
  </aside>
);
