import { shareOf, vat } from "@/lib/commerce/money";

export const isNet = (treatment: string) => treatment === "net_plus_vat";

/** Okurun göreceği fiyat; eski kayıtlarda KDV'nin fiyata dahil olup olmadığı bilinmez. */
export function toPrice({ priceAmount, priceTaxTreatment }: { priceAmount: bigint | null; priceTaxTreatment: string }) {
  const listed = Number(priceAmount ?? 0);
  const isVatKnown = isNet(priceTaxTreatment);
  return { price: isVatKnown ? listed + shareOf(listed, vat) : listed, isVatKnown };
}
