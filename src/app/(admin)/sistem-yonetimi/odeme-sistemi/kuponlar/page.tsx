import styles from "@/components/admin/admin.module.css";
import { SelectField, TextField, toOptions } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Badge, Panel } from "@/components/admin/Panel";
import { RecordList } from "@/components/admin/RecordList";
import request from "@/components/admin/request.module.css";
import { couponScope, platformCouponsPage as page, salesPaths } from "@/content/admin/commerce";
import { couponsPage } from "@/content/commerce";
import { discountText } from "@/lib/commerce/money";
import { shortDate } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import { getCouponTargets, getPlatformCoupons } from "@/server/admin/platform-coupons";
import { createPlatformCouponAction, setPlatformCouponActiveAction } from "@/server/admin/sales-actions";

export const metadata = { title: page.seoTitle };

type Targets = Awaited<ReturnType<typeof getCouponTargets>>;

function CreateForm({ works, writers }: Targets) {
  const { fields } = couponsPage;
  return (
    <div className={request.fields}>
      <InlineForm action={createPlatformCouponAction} submit={page.create.submit} tone="primary" resetOnSuccess>
        <TextField
          label={fields.code}
          hint={fields.codeHint}
          name="code"
          minLength={3}
          maxLength={32}
          placeholder="ILKOKU20"
          autoCapitalize="characters"
          required
        />
        <SelectField
          label={fields.type}
          name="discountType"
          options={toOptions({ percent: fields.percent, fixed: fields.fixed })}
        />
        <TextField
          label={fields.value}
          hint={fields.valueHint}
          name="discountValue"
          inputMode="decimal"
          placeholder="20"
          required
        />
        <SelectField label={page.fields.scope} name="scope" options={toOptions(couponScope)} />
        <SelectField
          label={page.fields.works}
          hint={page.fields.multiple}
          name="workIds"
          options={works}
          size={5}
          multiple
        />
        <SelectField
          label={page.fields.authors}
          hint={page.fields.multiple}
          name="authorIds"
          options={writers}
          size={5}
          multiple
        />
        <TextField label={fields.startsAt} type="date" name="startsAt" />
        <TextField label={fields.endsAt} type="date" name="endsAt" />
        <TextField label={fields.totalLimit} type="number" name="totalUsageLimit" min={1} placeholder={fields.unlimited} />
        <TextField label={fields.userLimit} type="number" name="perUserUsageLimit" min={1} defaultValue={1} />
      </InlineForm>
    </div>
  );
}

export default async function PlatformCouponsPage() {
  await requireAdmin(salesPaths.coupons);
  const [targets, coupons] = await Promise.all([getCouponTargets(), getPlatformCoupons()]);
  const texts = couponsPage.list;

  return (
    <>
      <PageHeading {...page} />
      <Panel eyebrow={page.create.eyebrow} title={page.create.title}>
        <p className={styles.text}>{page.create.text}</p>
        <CreateForm {...targets} />
      </Panel>
      <Panel eyebrow={page.list.eyebrow} title={page.list.title} count={coupons.length}>
        <RecordList rows={coupons} empty={page.list.empty}>
          {({ id, code, status, hasEnded, scope, targets: names, discountType, discountValue, ...coupon }) => {
            const isActive = status === "active" && !hasEnded;
            return (
              <>
                <div className={styles.row}>
                  <strong className={styles.code}>{code}</strong>
                  <Badge tone={isActive ? "good" : "plain"}>{hasEnded ? texts.ended : isActive ? texts.active : texts.paused}</Badge>
                  <Badge tone="calm">{couponScope[scope]}</Badge>
                </div>
                <p>
                  {discountText(discountType, discountValue)} indirim · {coupon.usageCount}
                  {coupon.totalUsageLimit ? ` / ${coupon.totalUsageLimit}` : ""} kullanım · kullanıcı başına{" "}
                  {coupon.perUserUsageLimit}
                </p>
                {names.length > 0 ? <p>{names.join(", ")}</p> : null}
                <small>
                  {coupon.startsAt ? shortDate(coupon.startsAt) : shortDate(coupon.createdAt)} –{" "}
                  {coupon.endsAt ? shortDate(coupon.endsAt) : texts.forever}
                </small>
                {hasEnded ? null : (
                  <InlineForm
                    action={setPlatformCouponActiveAction.bind(null, id, !isActive)}
                    submit={isActive ? texts.pause : texts.activate}
                  />
                )}
              </>
            );
          }}
        </RecordList>
      </Panel>
    </>
  );
}
