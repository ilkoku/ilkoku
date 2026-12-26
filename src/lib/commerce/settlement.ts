import { serviceFee, shareOf, vat, withholdingTax } from "./money";

/** Yazarın eline geçecek tutarın örnek hesabı. Yalnız ekranda gösterilir; hiçbir kayda ya da ödemeye girmez. */
export function previewSettlement(netPrice: number, commissionRate: number, hasInvoice: boolean) {
  const commission = shareOf(netPrice, commissionRate);
  const royalty = netPrice - commission;
  const invoiceVat = hasInvoice ? shareOf(royalty, vat) : 0;
  const service = hasInvoice ? 0 : shareOf(netPrice, serviceFee);
  const serviceVat = shareOf(service, vat);
  const withholding = hasInvoice ? 0 : shareOf(royalty, withholdingTax);

  return {
    commission,
    royalty,
    invoiceVat,
    service,
    serviceVat,
    withholding,
    payment: royalty + invoiceVat - service - serviceVat - withholding,
  };
}
