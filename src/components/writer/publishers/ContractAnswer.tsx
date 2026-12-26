import { AccountForm } from "@/components/account/AccountForm";
import { TextArea } from "@/components/account/Field";
import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { publishersPage } from "@/content/publishers";
import { acceptContractAction, rejectContractAction } from "@/server/writer/publisher-actions";

import styles from "./publishers.module.css";

const texts = publishersPage.contractAnswer;

/** Yazarın gönderilen yayın sözleşmesine yanıtı: kabul ya da gerekçeli ret. */
export const ContractAnswer = ({ submissionId, version }: { submissionId: string; version: number }) => (
  <div className={styles.answer}>
    <p>{texts.text}</p>
    <ActionButton
      className={desk.primary}
      label={texts.accept}
      question={texts.acceptQuestion}
      action={() => acceptContractAction(submissionId, version)}
    />
    <details>
      <summary className={desk.outline}>{texts.reject}</summary>
      <AccountForm action={rejectContractAction.bind(null, submissionId, version)} submit={texts.submit}>
        <TextArea label={texts.reason} hint={texts.reasonHint} name="reason" minLength={10} maxLength={2000} rows={4} required />
      </AccountForm>
    </details>
  </div>
);
