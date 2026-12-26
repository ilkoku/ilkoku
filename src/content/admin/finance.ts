import type {
  AuthorTaxDocumentKind,
  AuthorTaxReviewDecision,
  LedgerEntryType,
  PayoutStatus,
} from "@/generated/prisma/client";
import { dateRange, type FilterFields } from "@/lib/admin/filters";
import type { OrderIssue } from "@/lib/commerce/order-review";
import type { TaxReviewState } from "@/lib/commerce/tax-review";

import { labelsOf, type State } from "./labels";
import { adminPaths } from "./navigation";

const eyebrow = "Finans ve gelirler";
const seo = (title: string) => `${title} | Yönetim`;

export const financePaths = {
  overview: adminPaths.finance,
  commission: `${adminPaths.finance}/ilkoku-gelirleri`,
  earnings: `${adminPaths.finance}/yazar-hakedisleri`,
  campaigns: `${adminPaths.finance}/kampanya-maliyetleri`,
  balances: `${adminPaths.finance}/yazar-bakiyeleri`,
  payouts: `${adminPaths.finance}/yazar-odemeleri`,
  ledger: `${adminPaths.finance}/finans-hareketleri`,
  rates: `${adminPaths.finance}/komisyon-yonetimi`,
  taxReview: `${adminPaths.finance}/yazar-vergi-inceleme`,
  orderReview: `${adminPaths.finance}/siparis-mali-inceleme`,
  reconciliation: `${adminPaths.finance}/mutabakat`,
  dayClose: `${adminPaths.finance}/gun-sonu-aktarim`,
  dayCloseDownload: `${adminPaths.finance}/gun-sonu-aktarim/indir`,
};

export const orderReviewHref = (orderNo: string) => `${financePaths.orderReview}?siparis=${encodeURIComponent(orderNo)}`;

export const financeTabs = {
  label: "Finans sayfaları",
  links: [
    { label: "Özet", href: financePaths.overview },
    { label: "İlkOku gelirleri", href: financePaths.commission },
    { label: "Yazar hakedişleri", href: financePaths.earnings },
    { label: "Kampanya maliyetleri", href: financePaths.campaigns },
    { label: "Yazar bakiyeleri", href: financePaths.balances },
    { label: "Yazar ödemeleri", href: financePaths.payouts },
    { label: "Finans hareketleri", href: financePaths.ledger },
    { label: "Komisyon", href: financePaths.rates },
    { label: "Vergi incelemesi", href: financePaths.taxReview },
    { label: "Sipariş incelemesi", href: financePaths.orderReview },
    { label: "Mutabakat", href: financePaths.reconciliation },
    { label: "Gün sonu", href: financePaths.dayClose },
  ],
};

export const ledgerType: Record<LedgerEntryType, string> = {
  sale_gross: "Brüt satış",
  author_coupon_discount: "Yazar kuponu indirimi",
  platform_coupon_discount: "İlkOku kuponu indirimi",
  payment_provider_fee: "Ödeme kuruluşu ücreti",
  platform_commission: "İlkOku komisyonu",
  author_earning: "Yazar hakedişi",
  refund: "İade",
  tax_withholding: "Vergi / stopaj",
  adjustment: "Düzeltme",
  payout: "Yazara ödeme",
};

export const payoutStatus: Record<PayoutStatus, State> = {
  pending: { label: "Bekliyor", tone: "wait" },
  processing: { label: "İşleniyor", tone: "wait" },
  paid: { label: "Ödendi", tone: "good" },
  failed: { label: "Başarısız", tone: "bad" },
  held: { label: "Bloke", tone: "bad" },
};

export const financePage = {
  seoTitle: seo("Finans ve gelirler"),
  eyebrow: "Muhasebe görünümü",
  title: "Finans ve gelirler",
  text: "Satış hacmini, yazar hakedişini, İlkOku komisyonunu, kampanya maliyetini ve yazar ödemelerini kayıtlı finans hareketlerinden izle.",
  totals: {
    title: "Hareket toplamları",
    gross: { label: "Toplam satış hacmi", text: "İlkOku geliri değildir" },
    earnings: { label: "Yazar hakedişi", text: "Komisyon düşülmüş" },
    commission: { label: "İlkOku komisyonu", text: "Aracılık geliri" },
    campaigns: { label: "Kampanya maliyeti", text: "İlkOku'nun karşıladığı kuponlar" },
  },
  balances: {
    title: "Yazar bakiyeleri",
    link: "Bakiyeleri aç",
    pending: "Bekleyen",
    available: "Ödenebilir",
    processing: "Ödeme sürecinde",
    paid: "Ödenen",
  },
  tools: [
    {
      id: "rates",
      title: "Komisyon yönetimi",
      text: "Genel, yazara özel ve esere özel oranları geçmiş siparişleri değiştirmeden yönet.",
      href: financePaths.rates,
    },
    {
      id: "tax",
      title: "Yazar vergi / belge incelemesi",
      text: "Yazarın fatura, e-SMM veya gider pusulası durumunu ve geçerlilik süresini kaydet.",
      href: financePaths.taxReview,
    },
    {
      id: "order",
      title: "Sipariş mali incelemesi",
      text: "Tek siparişin fiyat, tahsilat, hareket ve hakediş ön hesabını birlikte kontrol et.",
      href: financePaths.orderReview,
    },
    {
      id: "reconciliation",
      title: "Mutabakat",
      text: "Ödenmiş sipariş, finans hareketi ve erişim hakkı arasındaki tutarsızlıkları bul.",
      href: financePaths.reconciliation,
    },
    {
      id: "day",
      title: "Gün sonu muhasebe aktarımı",
      text: "Kapanmış bir günün sipariş, iade ve hareketlerini muhasebeciye verilecek dosya olarak indir.",
      href: financePaths.dayClose,
    },
  ],
  open: "Aç",
  records: (entries: number, payouts: number) =>
    `${entries.toLocaleString("tr-TR")} finans hareketi ve ${payouts.toLocaleString("tr-TR")} yazar ödemesi kayıtlı. Bakiyeler bu hareketlerin özetidir; tutarsızlıkta hareketler esas alınır.`,
};

const ledgerSearch = (placeholder: string) => ({ arama: { type: "search", label: "Ara", placeholder } }) as const;

/** Tek türdeki hareketleri gösteren üç sayfanın metinleri. */
export const ledgerPages = {
  commission: {
    seoTitle: seo("İlkOku gelirleri"),
    eyebrow,
    title: "İlkOku gelirleri",
    text: "Yalnız kayıtlı komisyon hareketleri. Brüt satış hacmi İlkOku geliri sayılmaz; gider ve vergi düşülmeden net kâr hesaplanmaz.",
    total: "Komisyon toplamı",
    amount: "İlkOku komisyonu",
    list: { title: "Komisyon hareketleri", noun: "hareket", empty: "Bu aramaya uyan komisyon hareketi yok." },
  },
  earnings: {
    seoTitle: seo("Yazar hakedişleri"),
    eyebrow,
    title: "Yazar hakedişleri",
    text: "Yalnız kayıtlı hakediş hareketleri. Bu ekranda yeni bir komisyon hesabı yapılmaz.",
    total: "Hakediş toplamı",
    amount: "Hakediş",
    list: { title: "Hakediş hareketleri", noun: "hareket", empty: "Bu aramaya uyan hakediş hareketi yok." },
  },
  campaigns: {
    seoTitle: seo("Kampanya maliyetleri"),
    eyebrow,
    title: "Kampanya maliyetleri",
    text: "İlkOku'nun karşıladığı kupon indirimleri. Bu tutarlar yazarın hakediş matrahını azaltmaz.",
    total: "Kampanya maliyeti",
    amount: "Kampanya maliyeti",
    list: { title: "Kampanya hareketleri", noun: "hareket", empty: "Bu aramaya uyan kampanya maliyeti yok." },
  },
};

export type LedgerPage = keyof typeof ledgerPages;

export const ledgerPageFilters = {
  ...ledgerSearch("Sipariş no, eser, yazar veya kupon"),
  ...dateRange,
} as const satisfies FilterFields;

export const ledgerPage = {
  seoTitle: seo("Finans hareketleri"),
  eyebrow,
  title: "Finans hareketleri",
  text: "Kayıtlı bütün finans hareketleri. Hareketler sonradan değiştirilmez; düzeltme yeni bir hareketle yapılır.",
  list: { title: "Hareketler", noun: "hareket", empty: "Bu süzgeçlere uyan hareket yok." },
};

export const ledgerFilters = {
  ...ledgerSearch("Sipariş no, eser, yazar, kupon veya kayıt anahtarı"),
  tur: { type: "choice", label: "Hareket türü", all: "Tüm türler", options: ledgerType },
  ...dateRange,
} as const satisfies FilterFields;

export const balancesPage = {
  seoTitle: seo("Yazar bakiyeleri"),
  eyebrow,
  title: "Yazar bakiyeleri",
  text: "Yazarların bekleyen, ödenebilir, ödeme sürecinde ve ödenmiş tutarları.",
  list: { title: "Bakiyeler", noun: "yazar", empty: "Bu aramaya uyan bakiye yok." },
};

export const balanceFilters = ledgerSearch("Yazar adı, e-posta veya İlkOku kimliği") satisfies FilterFields;

export const payoutsPage = {
  seoTitle: seo("Yazar ödemeleri"),
  eyebrow,
  title: "Yazar ödemeleri",
  text: "Yazarlara yapılan ödemelerin kayıtları.",
  notice: {
    title: "Buradan para gönderilmez",
    text: "Bu ekran yalnız kayıtları gösterir. Ödeme yöntemi, eşik ve banka aktarımı kesinleşmeden ödeme başlatma düğmesi eklenmedi.",
  },
  list: { title: "Ödeme kayıtları", noun: "ödeme", empty: "Bu süzgeçlere uyan yazar ödemesi yok." },
};

export const payoutFilters = {
  ...ledgerSearch("Yazar, yöntem veya referans"),
  durum: { type: "choice", label: "Ödeme durumu", all: "Tüm durumlar", options: labelsOf(payoutStatus) },
  ...dateRange,
} as const satisfies FilterFields;

export const rateSource: Record<string, string> = {
  work: "Esere özel",
  author: "Yazara özel",
  general: "Genel",
  global: "Genel",
};

export const ratesPage = {
  seoTitle: seo("Komisyon"),
  eyebrow,
  title: "Komisyon",
  text: "Oran sipariş anında sabitlenir. Burada yapılan değişiklik yalnız sonraki siparişlere uygulanır.",
  priority: {
    title: "Öncelik: eser, yazar, genel",
    text: "Esere özel oran yazara özel orandan, o da genel orandan önce gelir. Bir oranı kaldırınca bir alttaki geçerli olur. Gider pusulasıyla çalışan yazarda alınan %5 + KDV aracılık hizmeti bu orandan ayrıdır.",
  },
  find: { label: "Yazar ara", submit: "Yazarı bul" },
  list: { title: "Yazar seçimi", noun: "yazar", empty: "Bu aramaya uyan yazar yok.", open: "Oranları yönet" },
  back: "Yazar listesi",
  author: "Yazara özel komisyon",
  works: "Esere özel oranlar",
  worksEmpty: "Yazarın eseri yok.",
  history: "Karar geçmişi",
  historyEmpty: "Bu yazar için özel oran kararı yok.",
  effective: (rate: string, source: string) => `Geçerli oran ${rate} · ${source}`,
  rate: "Oran (%)",
  save: "Oranı kaydet",
  reset: "Özel oranı kaldır",
  saved: "Karar kaydedildi. Önceki siparişler değişmedi.",
  set: "Oran tanımlandı",
  removed: "Özel oran kaldırıldı",
  passive: "Bu hesap etkin olmadığı için oranı değiştirilemez.",
  errors: {
    rate: "Oran 0 ile 90 arasında, en çok iki ondalıklı olmalı.",
    writer: "Etkin bir yazar hesabı bulunamadı.",
    work: "Bu eser yazarın eserleri arasında yok.",
    noRule: "Kaldırılacak özel oran yok.",
  },
};

export const writerFilters = ledgerSearch("Yazar adı, e-posta veya İlkOku kimliği") satisfies FilterFields;

export const taxDocument: Record<AuthorTaxDocumentKind, string> = {
  commercial_invoice: "Fatura",
  self_employed_receipt: "e-Serbest meslek makbuzu",
  gvk18_expense_receipt: "Gider pusulası",
};

export const taxDecision: Record<AuthorTaxReviewDecision, string> = {
  verified: "Uygun",
  needs_revision: "Düzeltme gerekli",
  revoked: "Geri çekildi",
};

export const taxReviewState: Record<TaxReviewState, State> = {
  missing: { label: "İnceleme yok", tone: "plain" },
  verified: { label: "Uygun", tone: "good" },
  needs_revision: { label: "Düzeltme gerekli", tone: "wait" },
  revoked: { label: "Geri çekildi", tone: "bad" },
  expired: { label: "Süresi doldu", tone: "bad" },
};

export const taxReviewPage = {
  seoTitle: seo("Yazar vergi incelemesi"),
  eyebrow,
  title: "Vergi incelemesi",
  text: "Yazarın hangi belgeyle çalışabileceğine dair sistem dışında yaptığın incelemenin sonucunu kaydet. Karar ödeme yetkisi vermez.",
  privacy:
    "Buraya vergi numarası, banka bilgisi veya belge görüntüsü yazma; yalnız kendi arşivindeki kaydın referansını gir.",
  list: { title: "Yazar seçimi", noun: "yazar", empty: "Bu aramaya uyan yazar yok.", open: "İncelemeyi aç" },
  back: "Yazar listesi",
  current: "Geçerli durum",
  declaration: { title: "Yazarın kendi beyanı", none: "Yazar fatura durumunu henüz bildirmedi." },
  form: {
    title: "Yeni inceleme kararı",
    kind: "Belge türü",
    decision: "Karar",
    reference: "Kanıt referansı",
    referenceHint: "5–64 karakter: harf, rakam, - ve _. Kişisel bilgi yazma.",
    validUntil: "Geçerlilik bitişi",
    validUntilHint: 'Yalnız "Uygun" kararında ve zorunlu.',
    confirm: 'Belgeyi sistem dışında inceledim. ("Uygun" kararı için zorunlu)',
    submit: "Kararı kaydet",
    saved: "İnceleme kararı kaydedildi. Önceki kararlar silinmedi.",
  },
  history: "Karar geçmişi",
  historyEmpty: "Bu yazar için inceleme kararı yok.",
  errors: {
    writer: "Etkin bir yazar hesabı bulunamadı.",
    choice: "Belge türünü ve kararı seç.",
    reference: "Kanıt referansı 5–64 karakter olmalı; harf, rakam, - ve _ kullanılabilir.",
    missingReference: "Uygun kararı için kanıt referansı gerekli.",
    unconfirmed: "Uygun kararı için belge incelemesini onayla.",
    validUntil: "Uygun kararı için ileri bir geçerlilik tarihi gir.",
    noValidUntil: "Geçerlilik tarihi yalnız uygun kararında kullanılır.",
  },
};

export const orderIssue: Record<OrderIssue, string> = {
  notPaid: "Sipariş ödenmiş durumda değil.",
  noSeller: "Siparişte satıcı kaydı yok.",
  platformSeller: "Eski kayıtta satıcı İlkOku görünüyor; yazar satıcı hesabı uygulanamaz.",
  price: "Sipariş anının KDV hariç fiyat kaydı yok ya da tutarları birbirini tutmuyor.",
  commission: "Sipariş anının komisyon oranı kaydı yok ya da tutarsız.",
  coupon: "Kupon kullanılmış; indirimin kime yansıdığı ve vergi matrahı ayrıca incelenmeli.",
  refund: "İade talebi veya işlenmiş iade var; tam tutar üzerinden hakediş hesaplanmaz.",
  payment: "Sipariş tutarıyla eşleşen tek bir başarılı tahsilat kaydı yok.",
  freePayment: "0 TL siparişte ödeme kaydı bulunmamalı.",
  ledger: "Brüt satış hareketi yok ya da sipariş tutarıyla eşleşmiyor.",
  access: "Okurun etkin erişim hakkı yok.",
  taxReview: "Yazarın ödeme tarihinde geçerli bir vergi / belge incelemesi yok.",
  receipt: "e-Serbest meslek makbuzunun stopaj ve KDV'si ayrıca hesaplanmalı.",
};

export const orderReviewPage = {
  seoTitle: seo("Sipariş mali incelemesi"),
  eyebrow,
  title: "Sipariş incelemesi",
  text: "Siparişin fiyat, KDV, tahsilat ve finans hareketlerini, ardından yazarın hakediş ön hesabını kontrol et. Hesap yalnız bilgidir, ödeme emri oluşturmaz.",
  recent: { title: "Son siparişler", noun: "sipariş", empty: "Henüz sipariş yok." },
  open: "Mali inceleme",
  notFound: "Bu numarayla bir sipariş bulunamadı.",
  orders: "Siparişi listede aç",
  taxLink: "Yazarın incelemesini aç",
  source: "Sipariş kayıtları",
  document: {
    title: "Satış belgesi",
    chosen: "Yazarın bu eser için seçimi",
    reviewed: "Ödeme tarihinde onaylı belge",
    unchosen: "Seçilmemiş",
    mismatch: "Yazarın seçtiği belge, onaylanmış belge türüyle uyuşmuyor.",
  },
  issues: { title: (count: number) => `Hesaplama durduruldu: ${count} kontrol gerekiyor` },
  free: "Hakediş matrahı 0 TL olan siparişte tahsilat, komisyon ve hakediş oluşmaz.",
  settlement: {
    title: "Hakediş ön hesabı",
    text: "Tutarlar siparişe sabitlenen fiyat ve komisyondan hesaplanır; mali müşavir onayı olmadan kesin hakediş sayılmaz. İlkOku'nun kendi KDV ve kurumlar vergisi bu hesaba girmez.",
    total: "Okurun ödediği",
    net: "KDV hariç satış",
    vat: "Satış KDV'si",
    commission: "İlkOku komisyonu",
    royalty: "Komisyon sonrası hakediş",
    invoiceVat: "Yazar faturasının KDV'si",
    service: "Aracılık hizmeti (%5)",
    serviceVat: "Aracılık hizmetinin KDV'si",
    withholding: "Stopaj (örnek %17)",
    payment: "Yazara ödenecek",
  },
};

export const orderReviewFilters = {
  siparis: { type: "search", label: "Sipariş numarası", placeholder: "ILK-…" },
} as const satisfies FilterFields;

export const reconciliationPage = {
  seoTitle: seo("Mutabakat"),
  eyebrow,
  title: "Mutabakat",
  text: "Ödenmiş siparişleri finans hareketi, erişim hakkı ve tahsilat kayıtlarıyla karşılaştır. Bu ekran hiçbir kaydı kendiliğinden düzeltmez.",
  metrics: {
    paid: "Ödenmiş sipariş",
    gross: "Brüt satış hareketi",
    access: "Etkin erişim hakkı",
    payments: "Başarılı tahsilat",
    pendingOrders: "Bekleyen sipariş",
    pendingPayments: "Bekleyen tahsilat",
  },
  clean: { title: "Uyarı yok", text: "Ödenmiş siparişlerin hareket ve erişim kayıtları tam." },
  warning: {
    title: (count: number) => `${count.toLocaleString("tr-TR")} mutabakat uyarısı`,
    text: "Kaynak kayıtlar incelenmeden sipariş, hareket veya erişim üzerinde değişiklik yapma.",
  },
  checks: {
    noGross: { title: "Ödenmiş ama brüt satış hareketi yok", text: "Finans hareketi eksik." },
    noAccess: { title: "Ödenmiş ama erişim hakkı yok", text: "Okur satın aldığı eseri açamıyor olabilir." },
    noEarning: {
      title: "Hakedişi incelenmeyi bekleyen",
      text: "Tutarı 0 TL'den büyük ama hakediş hareketi yok. Bu tek başına hata değildir; belge ve hakediş kontrolü gerekir.",
    },
  },
  empty: "Bu kontrolde kayıt yok.",
  limit: (shown: number, total: number) => `En yeni ${shown} kayıt gösteriliyor; toplam ${total.toLocaleString("tr-TR")}.`,
};

export const dayClosePage = {
  seoTitle: seo("Gün sonu"),
  eyebrow,
  title: "Gün sonu",
  text: "Kapanmış bir günün sipariş, iade ve finans hareketlerini tek dosyada indir. Gün, Türkiye saatine göre sayılır.",
  form: {
    title: "Günü seç",
    day: "İş günü",
    submit: "Dosyayı indir",
    hint: "Yalnız bitmiş günler seçilebilir.",
  },
  emptyDay: (day: string) => `${day} gününde sipariş, iade ya da finans hareketi yok; dosya hazırlanmadı.`,
  files: {
    title: "Dosyanın içindekiler",
    text: "Tablolar Türkçe Excel'de doğrudan açılır; tutarlar TL'dir.",
  },
  notice: {
    title: "Fatura oluşturmaz",
    text: "Dosya muhasebeciye verilecek ön hazırlıktır. Hakediş ve vergi tutarları ön hesaptır; uyarılar dosyasındaki siparişler ön hazırlık tablosuna girmez.",
  },
  errors: {
    forbidden: "Bu dosyayı yalnız yöneticiler indirebilir.",
    day: "Bitmiş bir gün seç.",
    limit: "Bu günün kayıt sayısı tek dosya sınırını aşıyor.",
  },
};
