import Link from "next/link";

import { AccountForm } from "@/components/account/AccountForm";
import { ContractText } from "@/components/contracts/ContractText";
import { accessTypes, saleStatus, workSalePage as page } from "@/content/commerce";
import { price, priceInput } from "@/lib/commerce/money";
import { dateTime } from "@/lib/format";
import {
  acceptAgreementAction,
  confirmSaleAction,
  saveAccessPlanAction,
  saveSaleModelAction,
} from "@/server/commerce/writer-actions";
import type { getWorkSale } from "@/server/commerce/writer-sales";

import { Facts, Step } from "./parts";
import styles from "./commerce.module.css";

type WorkSale = NonNullable<Awaited<ReturnType<typeof getWorkSale>>>;
type StepProps = { work: WorkSale; isOpen: boolean };

const WorkField = ({ work }: { work: WorkSale }) => <input type="hidden" name="work" value={work.id} />;

const countOf = ({ chapters }: WorkSale, access: keyof typeof accessTypes) =>
  chapters.filter((chapter) => chapter.access === access).length;

export function AccessStep({ work, isOpen }: StepProps) {
  const texts = page.access;
  const planned = work.chapters.filter(({ access }) => access).length;

  return (
    <Step {...texts} isOpen={isOpen} badge={work.isPlanned ? texts.complete : `${planned}/${work.chapters.length} planlandı`}>
      {work.chapters.length > 0 ? (
        <AccountForm action={saveAccessPlanAction} submit={texts.submit}>
          <WorkField work={work} />
          <ul className={styles.chapters}>
            {work.chapters.map(({ id, title, position, access }) => (
              <li key={id}>
                <div id={`bolum-${id}`}>
                  <strong>
                    Bölüm {position}: {title}
                  </strong>
                  <small>{access ? `Kaydedildi: ${accessTypes[access]}` : texts.unsaved}</small>
                </div>
                <div role="radiogroup" aria-labelledby={`bolum-${id}`}>
                  {(["preview", "locked"] as const).map((key) => (
                    <label key={key}>
                      <input type="radio" name={id} value={key} defaultChecked={access === key} required />
                      {accessTypes[key]}
                    </label>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </AccountForm>
      ) : (
        <p className={styles.empty}>{texts.empty}</p>
      )}
    </Step>
  );
}

export function ModelStep({ work, isOpen }: StepProps) {
  const texts = page.model;
  const { sale, isPriced, isMinor, lastConsent } = work;
  const model = sale?.model ?? "free";

  return (
    <Step {...texts} isOpen={isOpen} badge={sale ? texts.done : texts.waiting}>
      <AccountForm action={saveSaleModelAction} submit={texts.submit}>
        <WorkField work={work} />
        <div className={styles.options}>
          <label className={styles.option}>
            <input type="radio" name="model" value="free" defaultChecked={model === "free"} />
            <span>
              <strong>{texts.free.label}</strong>
              <small>{texts.free.text}</small>
            </span>
          </label>
          <div className={styles.option}>
            <input id="ucretli" type="radio" name="model" value="paid" defaultChecked={model === "paid"} disabled={isMinor} />
            <span>
              <label htmlFor="ucretli">
                <strong>{texts.paid.label}</strong>
              </label>
              {isPriced ? (
                <label className={styles.priceField}>
                  {sale?.isOldPrice ? texts.oldPrice : texts.price}
                  <input
                    name="price"
                    inputMode="decimal"
                    placeholder="149,00"
                    defaultValue={sale?.price ? priceInput(sale.price) : ""}
                    autoComplete="off"
                  />
                </label>
              ) : (
                <>
                  <strong>0 TL</strong>
                  <small>{isMinor ? texts.paid.minor : texts.paid.text}</small>
                </>
              )}
            </span>
          </div>
        </div>
        <fieldset className={`${styles.options} ${styles.saleDocument}`}>
          <legend>{texts.document.legend}</legend>
          <p>{texts.document.text}</p>
          {(["invoicing", "non_invoicing"] as const).map((key) => (
            <label key={key} className={styles.option}>
              <input type="radio" name="document" value={key} defaultChecked={work.document === key} />
              <span>
                <strong>{texts.document.options[key].label}</strong>
                <small>{texts.document.options[key].text}</small>
              </span>
            </label>
          ))}
        </fieldset>
      </AccountForm>
      <p className={styles.stamps}>
        {texts.updated}: <strong>{sale ? dateTime(sale.updatedAt) : texts.never}</strong>
        <br />
        {texts.confirmed}:{" "}
        <strong>
          {lastConsent
            ? `${texts[lastConsent.publicationModel].label} · ${dateTime(lastConsent.confirmedAt)}`
            : texts.never}
        </strong>
      </p>
    </Step>
  );
}

export function AgreementStep({ work, isOpen }: StepProps) {
  const texts = page.agreement;
  const { agreement, isAccepted } = work;
  if (!agreement) {
    return (
      <Step {...texts} isOpen={isOpen} badge={texts.notReady}>
        <p className={styles.notice}>
          <strong>{texts.defaultTitle}</strong>
          <br />
          {texts.unavailable}
        </p>
      </Step>
    );
  }

  const heading = `${agreement.title} · Sürüm ${agreement.version}`;
  return (
    <Step {...texts} isOpen={isOpen} badge={isAccepted ? `Kabul edildi · Sürüm ${agreement.version}` : texts.waiting}>
      {isAccepted ? (
        <>
          <p className={styles.done}>{texts.acceptedText}</p>
          <details className={styles.details}>
            <summary>
              {heading} · {texts.toggle}
            </summary>
            <div className={styles.document}>
              <ContractText text={agreement.body} />
            </div>
          </details>
        </>
      ) : (
        <>
          <strong>{heading}</strong>
          <div className={styles.document} tabIndex={0}>
            <ContractText text={agreement.body} />
          </div>
          <AccountForm action={acceptAgreementAction} submit={texts.submit}>
            <input type="hidden" name="document" value={agreement.hash} />
            <label className={styles.confirm}>
              <input type="checkbox" name="accepted" />
              {texts.confirmation}
            </label>
          </AccountForm>
        </>
      )}
    </Step>
  );
}

export function FinalStep({ work, isOpen }: StepProps) {
  const texts = page.final;
  const { sale, isPriced, agreement, isAccepted, canConfirm } = work;
  const isPaid = sale?.model === "paid";
  const lockedCount = countOf(work, "locked");
  const priceLabel = price(sale?.price ?? 0);
  const settled = work.waitsSeller
    ? texts.sellerWait
    : {
        active: isPaid ? texts.onSale : texts.published,
        ready: texts.ready,
        draft: null,
        paused: null,
      }[sale?.status ?? "draft"];

  const settledText = work.waitsSeller ? texts.sellerWaitText : sale?.status === "ready" ? texts.readyText : null;

  const question = () => {
    if (!isPaid) return texts.confirmFree;
    return isPriced ? texts.confirmPrice(priceLabel) : texts.confirmZero;
  };

  return (
    <Step {...texts} isOpen={isOpen} badge={saleStatus[work.waitsSeller ? "seller" : (sale?.status ?? "draft")]}>
      <Facts
        items={{
          "Yayın modeli": isPaid ? page.model.paid.label : page.model.free.label,
          Fiyat: isPaid ? priceLabel : "—",
          ...(isPaid ? { Belge: work.document ? page.model.document.chosen[work.document] : "Seçilmedi" } : {}),
          [accessTypes.preview]: `${countOf(work, "preview")} bölüm`,
          [accessTypes.locked]: isPaid || lockedCount === 0 ? `${lockedCount} bölüm` : texts.lockedInFree(lockedCount),
          Sözleşme: agreement && isAccepted ? `Sürüm ${agreement.version} kabul edildi` : "Bekliyor",
        }}
      />
      {settled ? (
        <p className={styles.done}>
          <strong>{settled}</strong>
          <br />
          {sale?.confirmedAt ? `Son onay tamamlandı · ${dateTime(sale.confirmedAt)}` : null}
          {settledText ? (
            <>
              <br />
              {settledText}
            </>
          ) : null}
          {work.waitsSeller ? (
            <>
              {" "}
              <Link href="/iletisim">{texts.sellerContact}</Link>
            </>
          ) : null}
        </p>
      ) : null}
      {!settled && canConfirm && isPaid && lockedCount > 0 ? (
        <p className={styles.notice}>{texts.lockWarning(lockedCount)}</p>
      ) : null}
      {!settled && canConfirm ? (
        <AccountForm action={confirmSaleAction} submit={isPaid ? texts.submitPaid : texts.submitFree}>
          <WorkField work={work} />
          <label className={styles.confirm}>
            <input type="checkbox" name="confirmed" />
            {question()}
          </label>
        </AccountForm>
      ) : null}
      {!settled && !canConfirm ? <p>{work.waitsTerms ? texts.termsWait : texts.missing}</p> : null}
    </Step>
  );
}
