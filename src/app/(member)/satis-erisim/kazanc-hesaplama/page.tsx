import Form from "next/form";
import Link from "next/link";

import styles from "@/components/writer/commerce/commerce.module.css";
import { CommerceHero, Facts, Panel } from "@/components/writer/commerce/parts";
import desk from "@/components/writer/desk.module.css";
import { earningsPage as page } from "@/content/commerce";
import { textParam, type SearchParams } from "@/lib/catalog/query";
import { parsePrice, price, priceInput, rate, serviceFee, shareOf, vat, withholdingTax } from "@/lib/commerce/money";
import { previewSettlement } from "@/lib/commerce/settlement";
import { getEarningsPreview } from "@/server/commerce/rates";
import { requireWriter } from "@/server/writer/access";

export const metadata = { title: page.seoTitle };

const path = "/satis-erisim/kazanc-hesaplama";

export default async function EarningsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const { id: authorId } = await requireWriter(path);
  const query = await searchParams;
  const requestedWork = textParam(query.eser);
  const { works, workId, commission, netPrice } = await getEarningsPreview(authorId, requestedWork);
  const typedPrice = textParam(query.fiyat);
  const typedAmount = parsePrice(typedPrice ?? "");
  const amount = netPrice ?? typedAmount ?? 0;
  const isInvalid = netPrice === null && Boolean(typedPrice) && typedAmount === null;
  const { form, basis } = page;

  const basisText = () => {
    if (!workId) return basis.manual;
    return netPrice === null ? basis.noPrice : basis.saved;
  };

  return (
    <>
      <CommerceHero eyebrow={page.eyebrow} title={page.title} text={page.text}>
        <Link className={desk.outline} href="/satis-erisim">
          {page.back}
        </Link>
      </CommerceHero>
      <div className={styles.pair}>
        <Panel eyebrow={page.eyebrow} title={form.title}>
          {requestedWork && !workId ? (
            <p className={styles.notice} role="alert">
              {form.unknownWork}
            </p>
          ) : null}
          {isInvalid ? (
            <p className={styles.notice} role="alert">
              {form.invalidPrice}
            </p>
          ) : null}
          <Form action={path} className={styles.fields} key={`${workId}-${typedPrice}-${amount}`}>
            <label>
              {form.work}
              <select name="eser" defaultValue={workId ?? ""}>
                <option value="">{form.noWork}</option>
                {works.map(({ id, title }) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {form.price}
              <input
                name="fiyat"
                inputMode="decimal"
                defaultValue={isInvalid ? typedPrice : priceInput(amount)}
                readOnly={netPrice !== null}
                autoComplete="off"
                required
              />
            </label>
            <button type="submit" className={desk.primary}>
              {form.submit}
            </button>
          </Form>
          <Facts
            items={{
              [`Geçerli komisyon (${page.sources[commission.source]})`]: rate(commission.points),
              "KDV hariç örnek fiyat": price(amount),
              [`Satış KDV'si (örnek ${rate(vat)})`]: price(shareOf(amount, vat)),
              "Okurun toplam ödemesi": price(amount + shareOf(amount, vat)),
            }}
          />
          <p>{basisText()}</p>
        </Panel>
        <div className={styles.results}>
          {([page.invoice, page.receipt] as const).map((texts) => {
            const result = previewSettlement(amount, commission.points, texts === page.invoice);
            return (
              <Panel key={texts.title} eyebrow={page.resultEyebrow} title={texts.title} text={texts.text}>
                <Facts
                  layout="sums"
                  items={{
                    [`Komisyon (${rate(commission.points)})`]: price(result.commission),
                    "Yazar belgesindeki KDV (varsayımsal)": price(result.invoiceVat),
                    [`Ek aracılık (${rate(serviceFee)}; yalnız uygun telifte)`]: price(result.service),
                    "Aracılık KDV'si": price(result.serviceVat),
                    "Komisyon sonrası yazar telif/belge matrahı": price(result.royalty),
                    [`Stopaj (uygun telifte ${rate(withholdingTax)})`]: price(result.withholding),
                    "Yazara tahmini banka ödemesi": price(result.payment),
                  }}
                />
              </Panel>
            );
          })}
        </div>
      </div>

      <div className={styles.links}>
        <Link className={desk.outline} href="/satis-erisim/odeme-vergi-bilgileri">
          {page.billing}
        </Link>
        <Link className={desk.outline} href="/gelirler">
          {page.income}
        </Link>
      </div>
      <div className={styles.notes}>
        {amount === 0 && !isInvalid ? <p className={styles.note}>{page.zero}</p> : null}
        <p className={styles.note}>{page.notice}</p>
        <p className={styles.note}>{page.warning}</p>
      </div>
    </>
  );
}
