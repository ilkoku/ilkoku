import { money } from "@/lib/format";

/** Tutarlar her yerde kuruş olarak tam sayı taşınır; yalnız ekrana yazılırken liraya çevrilir. */
export const price = (minor: number | bigint) => money(Number(minor) / 100);

const isGrouped = (text: string) => /^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(text);

/** "149,00", "149.5" ya da "1.250,50" yazısını kuruşa çevirir; para değilse boş döner. */
export function parsePrice(text: string): number | null {
  const typed = text.trim();
  const plain = isGrouped(typed) ? typed.replaceAll(".", "") : typed;
  const [match, whole, fraction = ""] = /^(\d{1,7})(?:[,.](\d{1,2}))?$/.exec(plain) ?? [];
  return match ? Number(whole) * 100 + Number(fraction.padEnd(2, "0")) : null;
}

/** Kuruşu form alanına yazılacak biçime çevirir. */
export const priceInput = (minor: number) => (minor / 100).toFixed(2).replace(".", ",");

/** Oranlar on binde birdir: 1500, yüzde 15 demektir. */
export const rate = (points: number) => `%${(points / 100).toLocaleString("tr-TR", { maximumFractionDigits: 2 })}`;

/** Kuponun indirimi: yüzde olduğu gibi, sabit tutar kuruş olarak saklanır. */
export const discountText = (type: "percent" | "fixed", value: number | bigint) =>
  type === "percent" ? `%${value}` : price(value);

export const shareOf = (minor: number, points: number) => Math.round((minor * points) / 10_000);

export const defaultCommission = 1500;
export const serviceFee = 500;
export const vat = 2000;
export const withholdingTax = 1700;
