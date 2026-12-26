import Link from "next/link";

import night from "@/components/account/night.module.css";
import { ActionButton } from "@/components/writer/ActionButton";
import styles from "@/components/writer/commerce/commerce.module.css";
import { CouponForm } from "@/components/writer/commerce/CouponForm";
import { CommerceHero, Facts, Panel } from "@/components/writer/commerce/parts";
import desk from "@/components/writer/desk.module.css";
import { StatLine } from "@/components/writer/StatLine";
import { couponsPage as page } from "@/content/commerce";
import { discountText } from "@/lib/commerce/money";
import { shortDate } from "@/lib/format";
import { getCoupons, getPaidWorks } from "@/server/commerce/coupons";
import { setCouponActiveAction } from "@/server/commerce/writer-actions";
import { requireWriter } from "@/server/writer/access";

export const metadata = { title: page.seoTitle };

export default async function CouponsPage() {
  const { id: authorId } = await requireWriter("/satis-erisim/kuponlar");
  const [works, coupons] = [await getPaidWorks(authorId), await getCoupons(authorId)];
  const { stats, create, list } = page;

  const couponForm = (
    <Panel key="form" eyebrow={create.eyebrow} title={create.title} text={create.text} badge={create.badge}>
      {works.length > 0 ? <CouponForm works={works} /> : <p className={styles.empty}>{create.empty}</p>}
    </Panel>
  );
  const couponList = (
    <Panel key="list" eyebrow={list.eyebrow} title={list.title} badge={`${coupons.length} kupon`}>
      {coupons.map(
        ({ id, code, work, isActive, hasEnded, startsAt, endsAt, ...coupon }) => (
          <article key={id} className={styles.record}>
            <header>
              <div>
                <p className={night.eyebrow}>{work ?? list.noWork}</p>
                <h3>{code}</h3>
              </div>
              <span className={desk.badge}>{hasEnded ? list.ended : isActive ? list.active : list.paused}</span>
              {hasEnded ? null : (
                <ActionButton
                  className={desk.outline}
                  label={isActive ? list.pause : list.activate}
                  action={setCouponActiveAction.bind(null, id, !isActive)}
                />
              )}
            </header>
            <Facts
              items={{
                İndirim: discountText(coupon.discountType, coupon.discountValue),
                Kullanım: coupon.usageLimit ? `${coupon.usageCount}/${coupon.usageLimit}` : String(coupon.usageCount),
                [list.perUser]: `${coupon.perUserLimit} kez`,
                Başlangıç: startsAt ? shortDate(startsAt) : list.forever,
                Bitiş: endsAt ? shortDate(endsAt) : list.forever,
              }}
            />
          </article>
        ),
      )}
      <p className={coupons.length > 0 ? styles.note : styles.empty}>{coupons.length > 0 ? list.note : list.empty}</p>
    </Panel>
  );

  return (
    <>
      <CommerceHero eyebrow={page.eyebrow} title={page.title} text={page.text}>
        <Link className={desk.outline} href="/satis-erisim">
          {page.back}
        </Link>
      </CommerceHero>
      <StatLine
        stats={[
          { label: stats.works, value: works.length },
          { label: stats.total, value: coupons.length },
          { label: stats.active, value: coupons.filter(({ isActive }) => isActive).length },
          { label: stats.usage, value: coupons.reduce((total, { usageCount }) => total + usageCount, 0) },
        ]}
      />
      {coupons.length > 0 ? [couponList, couponForm] : [couponForm, couponList]}
      <p className={styles.note}>{page.notice}</p>
    </>
  );
}
