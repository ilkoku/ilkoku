import { publishingPage } from "@/content/admin/legal";
import { decimalInput, money, shortDateTime } from "@/lib/format";
import { savePublishingContractAction, withdrawPublishingContractAction } from "@/server/admin/legal-actions";
import type { getPublishingProcess } from "@/server/admin/publishing-contracts";

import styles from "./admin.module.css";
import { NoteField, TextField } from "./fields";
import { InlineForm } from "./InlineForm";
import { Facts, Notice } from "./Panel";
import request from "./request.module.css";

type Process = NonNullable<Awaited<ReturnType<typeof getPublishingProcess>>>;
type Contract = Process["contract"];

const { terms: texts, withdraw } = publishingPage;

/** Hazırlanan ya da reddedilen sözleşmenin koşulları. */
export function TermsForm({ id, contract }: { id: string; contract: Contract }) {
  return (
    <>
      {contract?.status === "rejected" ? <Notice text={texts.resend} tone="wait" /> : null}
      <div className={request.fields}>
        <InlineForm
          key={`${contract?.version}:${contract?.status}`}
          action={savePublishingContractAction.bind(null, id, contract?.version ?? null)}
          submit={texts.save}
          second={{ value: "send", label: texts.send }}
        >
          <TextField
            label={texts.royalty}
            hint={texts.royaltyHint}
            name="royaltyPercentage"
            inputMode="decimal"
            defaultValue={contract ? decimalInput(contract.royaltyPercentage.toNumber()) : ""}
            required
          />
          <TextField
            label={texts.advance}
            hint={texts.advanceHint}
            name="advanceAmount"
            inputMode="decimal"
            defaultValue={contract?.advanceAmount ? decimalInput(contract.advanceAmount.toNumber()) : ""}
          />
          <TextField
            label={texts.months}
            name="rightsPeriodMonths"
            type="number"
            min={1}
            max={600}
            defaultValue={contract?.rightsPeriodMonths ?? 60}
            required
          />
          <TextField
            label={texts.territory}
            name="territory"
            maxLength={180}
            defaultValue={contract?.territory ?? "Türkiye"}
            required
          />
          <NoteField
            label={texts.notes}
            hint={texts.notesHint}
            name="notes"
            rows={6}
            maxLength={10_000}
            defaultValue={contract?.notes ?? ""}
          />
          <label className={request.confirm}>
            <input type="checkbox" name="confirmation" value="confirmed" />
            {texts.confirmation}
          </label>
        </InlineForm>
      </div>
    </>
  );
}

/** Yazara gönderilmiş ya da kabul edilmiş sözleşmenin değişmeyen koşulları. */
export function SentTerms({ id, contract }: { id: string; contract: NonNullable<Contract> }) {
  const { values } = texts;
  return (
    <>
      <Facts
        items={[
          { label: values.royalty, value: `%${decimalInput(contract.royaltyPercentage.toNumber())}` },
          { label: values.advance, value: contract.advanceAmount && money(contract.advanceAmount.toNumber()) },
          { label: values.months, value: `${contract.rightsPeriodMonths} ay` },
          { label: values.territory, value: contract.territory },
          { label: values.sentAt, value: contract.sentAt && shortDateTime(contract.sentAt) },
        ]}
      />
      {contract.notes ? <Notice title={texts.notes} text={contract.notes} /> : null}
      {contract.status === "sent" ? (
        <div className={styles.group}>
          <h3>{withdraw.title}</h3>
          <p className={styles.text}>{withdraw.text}</p>
          <InlineForm
            action={withdrawPublishingContractAction.bind(null, id, contract.version)}
            submit={withdraw.submit}
            question={withdraw.question}
            tone="danger"
          />
        </div>
      ) : null}
    </>
  );
}
