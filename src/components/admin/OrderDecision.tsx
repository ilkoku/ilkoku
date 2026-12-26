import { orderDecision as texts } from "@/content/admin/commerce";
import type { OrderStatus, RefundStatus } from "@/generated/prisma/client";
import { price } from "@/lib/commerce/money";
import { shortDateTime } from "@/lib/format";
import { cancelOrderAction, refundOrderAction, rejectRefundAction } from "@/server/admin/sales-actions";

import styles from "./admin.module.css";
import { Confirmation, NoteField } from "./fields";
import { InlineForm } from "./InlineForm";
import { Notice, Panel } from "./Panel";
import request from "./request.module.css";

type OrderDecisionProps = {
  order: {
    id: string;
    status: OrderStatus;
    finalAmount: bigint;
    refunds: { status: RefundStatus; reason: string | null; createdAt: Date }[];
  };
};

const requiredNote = { minLength: 5, maxLength: 300, required: true };

/** Siparişin iptal ve iade kararı; kapanmış siparişte verilecek karar kalmadığı için görünmez. */
export function OrderDecision({ order: { id, status, finalAmount, refunds } }: OrderDecisionProps) {
  const { cancel, refund, reject } = texts;
  const waiting = refunds.find((record) => record.status === "requested");
  if (status !== "pending_payment" && status !== "paid") return null;

  return (
    <Panel title={texts.title}>
      {waiting ? (
        <Notice
          title={texts.request.title(shortDateTime(waiting.createdAt))}
          text={waiting.reason ?? texts.request.empty}
          tone="wait"
        />
      ) : null}
      <div className={request.decisions}>
        {status === "pending_payment" ? (
          <section>
            <h3>{cancel.title}</h3>
            <p className={styles.text}>{cancel.text}</p>
            <InlineForm action={cancelOrderAction.bind(null, id)} submit={cancel.submit} tone="danger">
              <NoteField {...cancel.note} maxLength={300} />
              <Confirmation>{cancel.confirm}</Confirmation>
            </InlineForm>
          </section>
        ) : (
          <section>
            <h3>{refund.title}</h3>
            <p className={styles.text}>{refund.text}</p>
            <InlineForm action={refundOrderAction.bind(null, id)} submit={refund.submit} tone="danger">
              <NoteField {...refund.note} {...requiredNote} />
              <Confirmation>{finalAmount > 0 ? refund.money(price(finalAmount)) : refund.confirm}</Confirmation>
            </InlineForm>
          </section>
        )}
        {waiting ? (
          <section>
            <h3>{reject.title}</h3>
            <p className={styles.text}>{reject.text}</p>
            <InlineForm action={rejectRefundAction.bind(null, id)} submit={reject.submit}>
              <NoteField {...reject.note} {...requiredNote} />
              <Confirmation>{reject.confirm}</Confirmation>
            </InlineForm>
          </section>
        ) : null}
      </div>
    </Panel>
  );
}
