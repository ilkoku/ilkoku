"use client";

import { useState } from "react";

import { AccountForm } from "@/components/account/AccountForm";
import { billingPage as page } from "@/content/commerce";
import type { Billing } from "@/server/commerce/billing";
import { saveBillingAction } from "@/server/commerce/writer-actions";

import styles from "./commerce.module.css";

type Status = Billing["invoiceStatus"];

export function BillingForm({ billing }: { billing: Billing | null }) {
  const [status, setStatus] = useState<Status | null>(billing?.invoiceStatus ?? null);
  const { details } = page;

  return (
    <AccountForm action={saveBillingAction} submit={page.submit}>
      <fieldset className={styles.options}>
        <legend>{page.legend}</legend>
        {(Object.keys(page.options) as Status[]).map((key) => (
          <label key={key} className={styles.option}>
            <input
              type="radio"
              name="invoiceStatus"
              value={key}
              checked={status === key}
              onChange={() => setStatus(key)}
              required
            />
            <span>
              <strong>{page.options[key].label}</strong>
              <small>{page.options[key].text}</small>
            </span>
          </label>
        ))}
      </fieldset>

      {status === "invoicing" ? (
        <section>
          <h2>{details.title}</h2>
          <p>{details.text}</p>
          <div className={styles.fields}>
            <label>
              {details.name}
              <input
                name="billingName"
                defaultValue={billing?.billingName ?? ""}
                minLength={3}
                maxLength={240}
                autoComplete="organization"
                required
              />
            </label>
            <label>
              {details.taxNumber}
              <input
                name="taxIdentifier"
                defaultValue={billing?.taxIdentifier ?? ""}
                inputMode="numeric"
                pattern="[0-9]{10,11}"
                maxLength={11}
                autoComplete="off"
                required
              />
            </label>
            <label>
              {details.taxOffice}
              <input name="taxOffice" defaultValue={billing?.taxOffice ?? ""} minLength={2} maxLength={160} required />
            </label>
            <label className={styles.wide}>
              {details.address}
              <textarea
                name="billingAddress"
                defaultValue={billing?.billingAddress ?? ""}
                minLength={12}
                maxLength={5000}
                rows={3}
                required
              />
            </label>
          </div>
        </section>
      ) : (
        <p>{status ? page.noInvoice : page.choose}</p>
      )}
      <p>{page.notice}</p>
    </AccountForm>
  );
}
