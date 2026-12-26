import { orderFilters, paymentFilters, refundFilters } from "./commerce";
import { ledgerFilters, ledgerPageFilters, payoutFilters } from "./finance";
import { adminHome } from "./navigation";

export const exportPath = `${adminHome}/liste-indir`;

export const exportTexts = {
  label: "Tabloyu indir (CSV)",
  forbidden: "Bu dosyayı yalnız yöneticiler indirebilir.",
  limit: "Liste tek dosyaya sığmıyor. Tarih aralığını daralt.",
};

/** İndirilebilen listeler: dosya adı, süzgeçleri ve sütunları. */
export const exportsByName = {
  orders: {
    file: "siparisler",
    filters: orderFilters,
    columns: ["Sipariş", "Durum", "Eser", "Yazar", "Okur", "Eser fiyatı", "İndirim", "Ödenen", "Kupon", "Tarih", "Tamamlanma"],
  },
  payments: {
    file: "odemeler",
    filters: paymentFilters,
    columns: ["Sipariş", "Durum", "Eser", "Okur", "Yöntem", "İşlem numarası", "Tutar", "Hata", "Tarih", "Tamamlanma"],
  },
  refunds: {
    file: "iadeler",
    filters: refundFilters,
    columns: ["Sipariş", "Durum", "Eser", "Okur", "Tutar", "Neden", "Tarih", "Tamamlanma"],
  },
  ledger: {
    file: "finans-hareketleri",
    filters: ledgerFilters,
    columns: ["Tür", "Tutar", "Sipariş", "Eser", "Yazar", "Kupon", "Tarih"],
  },
  commission: {
    file: "ilkoku-gelirleri",
    filters: ledgerPageFilters,
    columns: ["Tür", "Tutar", "Sipariş", "Eser", "Yazar", "Kupon", "Tarih"],
  },
  earnings: {
    file: "yazar-hakedisleri",
    filters: ledgerPageFilters,
    columns: ["Tür", "Tutar", "Sipariş", "Eser", "Yazar", "Kupon", "Tarih"],
  },
  campaigns: {
    file: "kampanya-maliyetleri",
    filters: ledgerPageFilters,
    columns: ["Tür", "Tutar", "Sipariş", "Eser", "Yazar", "Kupon", "Tarih"],
  },
  payouts: {
    file: "yazar-odemeleri",
    filters: payoutFilters,
    columns: ["Yazar", "Durum", "Tutar", "Yöntem", "Referans", "Tarih", "Ödeme tarihi"],
  },
};

export type ExportName = keyof typeof exportsByName;
