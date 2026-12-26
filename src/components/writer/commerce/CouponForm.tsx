import { AccountForm } from "@/components/account/AccountForm";
import { couponsPage } from "@/content/commerce";
import { createCouponAction } from "@/server/commerce/writer-actions";

import styles from "./commerce.module.css";

export function CouponForm({ works }: { works: { id: string; title: string }[] }) {
  const { fields, create } = couponsPage;
  return (
    <AccountForm action={createCouponAction} submit={create.submit} resetOnSuccess>
      <div className={styles.fields}>
        <label>
          {fields.work}
          <select name="workId" defaultValue="" required>
            <option value="">{fields.chooseWork}</option>
            {works.map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <label>
          {fields.code}
          <input
            name="code"
            minLength={3}
            maxLength={32}
            placeholder="YENIYAZAR20"
            autoCapitalize="characters"
            autoComplete="off"
            required
          />
          <small>{fields.codeHint}</small>
        </label>
        <label>
          {fields.type}
          <select name="discountType" required>
            <option value="percent">{fields.percent}</option>
            <option value="fixed">{fields.fixed}</option>
          </select>
        </label>
        <label>
          {fields.value}
          <input name="discountValue" inputMode="decimal" placeholder="20" autoComplete="off" required />
          <small>{fields.valueHint}</small>
        </label>
        <label>
          {fields.startsAt}
          <input type="date" name="startsAt" />
        </label>
        <label>
          {fields.endsAt}
          <input type="date" name="endsAt" />
        </label>
        <label>
          {fields.totalLimit}
          <input type="number" name="totalUsageLimit" min={1} placeholder={fields.unlimited} />
        </label>
        <label>
          {fields.userLimit}
          <input type="number" name="perUserUsageLimit" min={1} defaultValue={1} />
        </label>
      </div>
    </AccountForm>
  );
}
