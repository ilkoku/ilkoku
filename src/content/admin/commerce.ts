import type {
  CouponOwner,
  CouponScope,
  EntitlementSource,
  EntitlementStatus,
  LegalPartyKind,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  RefundStatus,
} from "@/generated/prisma/client";
import { dateRange, type FilterFields } from "@/lib/admin/filters";

import { labelsOf, type State } from "./labels";
import { adminPaths } from "./navigation";

const eyebrow = "Ödeme sistemi";
const seo = (title: string) => `${title} | Yönetim`;

export const salesPaths = {
  overview: adminPaths.sales,
  orders: `${adminPaths.sales}/siparisler`,
  payments: `${adminPaths.sales}/odemeler`,
  refunds: `${adminPaths.sales}/iadeler`,
  entitlements: `${adminPaths.sales}/erisim-haklari`,
  coupons: `${adminPaths.sales}/kuponlar`,
  sellers: `${adminPaths.sales}/satici-yetkileri`,
  providers: `${adminPaths.sales}/saglayicilar`,
  settings: `${adminPaths.sales}/ayarlar`,
};

export const salesTabs = {
  label: "Ödeme sistemi sayfaları",
  links: [
    { label: "Özet", href: salesPaths.overview },
    { label: "Siparişler", href: salesPaths.orders },
    { label: "Ödemeler", href: salesPaths.payments },
    { label: "İadeler", href: salesPaths.refunds },
    { label: "Erişim hakları", href: salesPaths.entitlements },
    { label: "Kuponlar", href: salesPaths.coupons },
    { label: "Satıcı yetkileri", href: salesPaths.sellers },
    { label: "Ödeme kanalları", href: salesPaths.providers },
    { label: "Ayarlar", href: salesPaths.settings },
  ],
};

export const orderStatus: Record<OrderStatus, State> = {
  draft: { label: "Taslak", tone: "plain" },
  pending_payment: { label: "Ödeme bekliyor", tone: "wait" },
  paid: { label: "Ödendi", tone: "good" },
  failed: { label: "Başarısız", tone: "bad" },
  cancelled: { label: "İptal edildi", tone: "plain" },
  refunded: { label: "İade edildi", tone: "calm" },
};

/** Bedeli 0 TL olan tamamlanmış siparişte para tahsil edilmemiştir. */
export const acquiredForFree: State = { label: "0 TL edinildi", tone: "good" };

export const paymentStatus: Record<PaymentStatus, State> = {
  pending: { label: "Bekliyor", tone: "wait" },
  succeeded: { label: "Başarılı", tone: "good" },
  failed: { label: "Başarısız", tone: "bad" },
  cancelled: { label: "İptal edildi", tone: "plain" },
  refunded: { label: "İade edildi", tone: "calm" },
};

export const refundStatus: Record<RefundStatus, State> = {
  requested: { label: "Talep edildi", tone: "wait" },
  approved: { label: "Onaylandı", tone: "calm" },
  rejected: { label: "Reddedildi", tone: "bad" },
  processing: { label: "İşleniyor", tone: "wait" },
  processed: { label: "Tamamlandı", tone: "good" },
};

export const entitlementStatus: Record<EntitlementStatus, State> = {
  active: { label: "Aktif", tone: "good" },
  revoked: { label: "Geri alındı", tone: "bad" },
  refunded: { label: "İade edildi", tone: "calm" },
};

export const entitlementSource: Record<EntitlementSource, string> = {
  purchase: "Satın alma",
  coupon: "Kupon",
  admin: "Yönetici",
  promotion: "Tanıtım",
};

export const paymentMethod: Record<PaymentMethod, string> = {
  card: "Kredi / Banka Kartı",
  carrier: "Telefon Faturama Yansıt",
  test: "Deneme",
};

export const couponOwner: Record<CouponOwner, string> = { author: "Yazar kuponu", platform: "İlkOku kuponu" };

export const sellerKind: Record<LegalPartyKind, string> = {
  individual: "Gerçek kişi",
  organization: "Şirket / tüzel kişi",
  platform: "İlkOku (eski kayıt)",
};

export const salesPage = {
  seoTitle: seo("Ödeme sistemi"),
  eyebrow: "Ticaret ve finans",
  title: "Ödeme sistemi",
  text: "Siparişleri, ödeme denemelerini, iadeleri ve okur erişimlerini tek ekranda takip et.",
  model: "Yazar satıcı, okur alıcı, İlkOku aracı ve komisyoncudur.",
  checkout: { open: "Satın alma açık", closed: "Satın alma kapalı" },
  metrics: {
    orders: "Sipariş",
    payments: "Ödeme denemesi",
    refunds: "İade kaydı",
    entitlements: "Etkin erişim hakkı",
    coupons: "Etkin İlkOku kuponu",
  },
  channels: {
    eyebrow: "Altyapı",
    title: "Ödeme kanalları",
    link: "Kanalları aç",
    ready: "Çalışıyor",
    missing: "Bağlı değil",
    free: "Ücretli 0 TL ayrı bir işlem yoludur: kart veya telefon tahsilatı gerektirmez, bu yüzden kanal sayılmaz.",
  },
  readiness: {
    eyebrow: "Kontrol merkezi",
    title: "Yapılandırma ve hazırlık",
    text: "Satın almanın, sözleşmelerin ve ödeme altyapısının hazır olup olmadığını ayarlar ekranından birlikte kontrol et.",
    closed: "Satın alma kapalı. Buradaki sayılar geçmiş veya hazırlık kayıtlarını gösterir.",
    noChannel: "Satın alma açık olsa da bağlı ödeme kanalı yok; gerçek tahsilat yapılamaz.",
    coupon: "İlkOku kuponundaki indirim yazarın hakedişini azaltmaz; maliyetini İlkOku karşılar.",
    link: "Ayar durumunu görüntüle",
  },
};

export const ordersPage = {
  seoTitle: seo("Siparişler"),
  eyebrow,
  title: "Siparişler",
  text: "Okur siparişlerini tutar, kupon, ödeme denemesi, erişim hakkı ve onay kaydıyla birlikte izle.",
  list: { title: "Sipariş listesi", noun: "sipariş", empty: "Bu süzgeçlere uyan sipariş yok." },
  metrics: { total: "Toplam", pending: "Ödeme bekliyor", paid: "Tamamlanan", refunded: "İade edilen" },
  paidNote: "0 TL edinimler de sayılır",
  review: "Mali inceleme",
};

export const orderFilters = {
  arama: { type: "search", label: "Ara", placeholder: "Sipariş no, eser, okur veya yazar" },
  durum: { type: "choice", label: "Sipariş durumu", all: "Tüm durumlar", options: labelsOf(orderStatus) },
  ...dateRange,
} as const satisfies FilterFields;

export const paymentsPage = {
  seoTitle: seo("Ödemeler"),
  eyebrow,
  title: "Ödemeler",
  text: "Kart ve telefon ödeme denemelerini, tahsilatsız 0 TL işlemlerden ayrı izle. Kart veya operatör bilgisi burada tutulmaz.",
  list: { title: "Ödeme denemeleri", noun: "deneme", empty: "Bu süzgeçlere uyan ödeme denemesi yok." },
  metrics: { total: "Toplam deneme", pending: "Bekleyen", succeeded: "Başarılı", failed: "Başarısız" },
  free: {
    title: "Ücretli 0 TL işlemleri",
    text: "Tamamlanmış 0 TL siparişleri okura erişim açar ama ödeme kaydı oluşturmaz; yukarıdaki sayılara girmez.",
    empty: "Tamamlanmış 0 TL siparişi yok.",
    all: "Bütün siparişler",
  },
};

export const paymentFilters = {
  arama: { type: "search", label: "Ara", placeholder: "Sipariş no, eser, ödeme kuruluşu veya işlem numarası" },
  durum: { type: "choice", label: "Ödeme durumu", all: "Tüm durumlar", options: labelsOf(paymentStatus) },
  ...dateRange,
} as const satisfies FilterFields;

export const refundsPage = {
  seoTitle: seo("İadeler"),
  eyebrow,
  title: "İadeler",
  text: "Okurların iade taleplerini ve tamamlanan iadeleri izle. Bir kaydın siparişini açıp kararını orada ver.",
  decide: "Siparişi aç ve karar ver",
  review: "Siparişi incele",
  list: { title: "İade kayıtları", noun: "kayıt", empty: "Bu süzgeçlere uyan iade kaydı yok." },
  metrics: { total: "Toplam", requested: "Talep", processing: "İşleniyor", processed: "Tamamlandı" },
};

export const refundFilters = {
  arama: { type: "search", label: "Ara", placeholder: "Sipariş no, eser, ödeme kuruluşu veya neden" },
  durum: { type: "choice", label: "İade durumu", all: "Tüm durumlar", options: labelsOf(refundStatus) },
  ...dateRange,
} as const satisfies FilterFields;

export const entitlementsPage = {
  seoTitle: seo("Erişim hakları"),
  eyebrow,
  title: "Erişim hakları",
  text: "Okurun esere erişim hakkını siparişi, kaynağı ve eserin satış durumuyla birlikte izle.",
  list: { title: "Erişim hakları", noun: "hak", empty: "Bu süzgeçlere uyan erişim hakkı yok." },
  metrics: { total: "Toplam", active: "Aktif", revoked: "Geri alınan", refunded: "İade edilen" },
};

export const entitlementFilters = {
  arama: { type: "search", label: "Ara", placeholder: "Eser, okur veya sipariş no" },
  durum: { type: "choice", label: "Erişim durumu", all: "Tüm durumlar", options: labelsOf(entitlementStatus) },
  kaynak: { type: "choice", label: "Kaynak", all: "Tüm kaynaklar", options: entitlementSource },
  ...dateRange,
} as const satisfies FilterFields;

export const couponScope: Record<CouponScope, string> = {
  all_paid_works: "Tüm ücretli eserler",
  selected_works: "Seçili eserler",
  selected_authors: "Seçili yazarlar",
};

export const platformCouponsPage = {
  seoTitle: seo("Kuponlar"),
  eyebrow,
  title: "Kuponlar",
  text: "Maliyetini İlkOku'nun karşıladığı kampanyaları yönet. Bu kuponlar yazarın hakedişini azaltmaz.",
  create: {
    eyebrow: "Yeni kampanya",
    title: "İlkOku kuponu oluştur",
    text: "Yazarın hakedişi eserin kuponsuz fiyatı üzerinden korunur. 0 TL bedelli eserde kupon ek indirim oluşturmaz; %100 kupon toplamı 0 TL'ye indirebilir.",
    submit: "Kampanyayı oluştur",
    saved: "İlkOku kuponu oluşturuldu.",
  },
  fields: {
    scope: "Kapsam",
    works: "Seçili eserler",
    authors: "Seçili yazarlar",
    multiple: "Birden çok seçim için Ctrl veya ⌘ tuşunu basılı tut.",
  },
  errors: {
    scope: "Kuponun kapsamını seç.",
    works: "En az bir ücretli eser seç.",
    authors: "En az bir etkin yazar seç.",
  },
  list: { eyebrow: "Kampanyalar", title: "İlkOku kuponları", empty: "Henüz İlkOku kuponu oluşturulmadı." },
  changed: "Kuponun durumu değiştirildi.",
};

export const providersPage = {
  seoTitle: seo("Ödeme kanalları"),
  eyebrow,
  title: "Ödeme kanalları",
  text: "Okurun ödeme yapabileceği kanallar ve bağlantı durumları.",
  list: "Kanallar",
  missing: "Bu kanala henüz bir ödeme kuruluşu bağlanmadı; tahsilat yapılamaz.",
  free: {
    title: "Ücretli 0 TL",
    state: "Kanalsız işlem",
    text: "Ödenecek toplam 0 TL olduğunda kart veya telefon tahsilatı olmadan çalışır. Eserin satın alınabilirliği sözleşme ve satıcı onayıyla ayrıca denetlenir.",
  },
  notice: {
    title: "Kanallar bu ekrandan açılmaz",
    text: "Ödeme kuruluşunun şifreleri yönetim ekranına yazılmaz; bağlantı sunucu ayarlarıyla kurulur. Doğrulanmamış bir ödeme bildirimi okura erişim açamaz.",
  },
};

export const salesSettingsPage = {
  seoTitle: seo("Ödeme ayarları"),
  eyebrow,
  title: "Ayarlar",
  text: "Satın almanın açılması için gereken koşulları tek yerden kontrol et.",
  zero: {
    title: "0 TL akışının hazırlığı",
    ready: "İşleme hazır",
    missing: "Eksikler var",
    text: "Bu akış ödeme kuruluşu gerektirmez. Sipariş için yürürlükteki okur koşulları, onaylı bir satıcı ve esere özel satış yetkisi zorunludur.",
    works: "0 TL ile hazır eser",
    worksNote: "Yayımlanmış ve ücretli",
    sellers: "Satıcısı onaylı",
    sellersNote: "Bu eserlerin içinde",
    terms: "Okur koşulları",
  },
  state: {
    title: "Satın alma durumu",
    checkout: "Satın alma",
    checkoutNote: "Sunucu ayarından açılıp kapanır",
    channel: "Ödeme kanalı",
    channelNote: "Bağlı ödeme kuruluşu",
    currency: "Para birimi",
    paid: "Ücretli erişim",
    paidNote: "Ayar, kanal ve sözleşmeler birlikte",
  },
  agreement: "Yazar yayın sözleşmesi",
  terms: "Okur satın alma koşulları",
  noTemplate: "Bu sözleşmenin kaydı bulunamadı.",
  placeholder: "Mevcut metin çalışma taslağıdır; nihai metin yazılmadan yürürlüğe alınamaz.",
  open: "Şablonu aç",
  links: { sellers: "Satıcı yetkilerini aç", reconciliation: "Mutabakatı aç" },
  notice: {
    title: "Bu ekran yalnız durumu gösterir",
    text: "Komisyon, vergi ve ödeme kuralları bu sayfadan değiştirilmez.",
  },
};

const evidence = "İncelenen resmî belgenin adresi (https)";

export const sellersPage = {
  seoTitle: seo("Satıcı yetkileri"),
  eyebrow,
  title: "Satıcı yetkileri",
  text: "Eserin satıcısı yazardır. Yazarın resmî kimliğini ve esere özel satış yetkisini belgeye dayanarak burada onayla. Onaysız eser satın alınamaz.",
  notice:
    "Yazarın fatura beyanı, satıcı kimliğinin ya da satış yetkisinin onayı yerine geçmez. Taslak kayıtlar satış açmaz.",
  metrics: { parties: "Doğrulanmış satıcı", rights: "Onay bekleyen yetki", current: "Geçerli eser satıcısı" },
  waiting: {
    title: "Satıcı onayı bekleyen eserler",
    text: "Yazarları satışı onayladı. Aşağıdaki dört adım tamamlanana kadar okurlar bu eserleri satın alamaz.",
    empty: "Onay bekleyen eser yok.",
  },
  choose: "Seç",
  draft: {
    title: "1. Satıcı taslağı oluştur",
    text: "Bilgileri resmî belgeden gir. Taslak, kimlik incelemesi bitmeden doğrulanmış sayılmaz.",
    noAuthor: "Satışa hazırlanmış ücretli eseri olan yazar yok.",
    fields: {
      kind: "Satıcı türü",
      author: "Yazar hesabı",
      legalName: "Resmî ad soyad / ticaret unvanı",
      taxIdentifier: "Vergi / kimlik numarası",
      taxOffice: "Vergi dairesi (varsa)",
      legalAddress: "Resmî tebligat adresi",
      contactEmail: "İletişim e-postası",
      contactPhone: "Telefon (varsa)",
    },
    submit: "Satıcı taslağını oluştur",
    saved: "Satıcı taslağı oluşturuldu; kimlik incelemesi bekliyor.",
  },
  identity: {
    title: "2. Resmî belgeyi incele, satıcıyı doğrula",
    empty: "Doğrulama bekleyen satıcı yok.",
    evidence,
    note: "İnceleme notu ve uyuşan bilgiler",
    confirm: "Resmî kaydın aslını inceledim ve bilgilerle eşleştirdim.",
    submit: "Kimliği doğrula",
    reject: "Kaydı reddet",
    rejectNote: "Ret gerekçesi",
    rejected: "Satıcı kaydı reddedildi. Doğru bilgiyle yeni bir taslak açabilirsin.",
    minor: "Üye 18 yaşından küçük ya da yaşını bildirmemiş. Satışı velisiz onaylanamaz; kaydı reddet.",
    repeated: (name: string) => `Aynı numara ${name} adına da kayıtlı. Doğrulamadan önce ikisini karşılaştır.`,
    saved: "Satıcının kimliği doğrulandı.",
  },
  rights: {
    title: "3. Eser satış yetkisi taslağı oluştur",
    text: "Yalnız doğrulanmış satıcının kendi eseri seçilebilir. Belge metninin özeti ve kaynağı saklanır.",
    empty: "Önce bir satıcının kimliğini doğrula; satıcının yayımlanmış ve ücretli bir eseri de olmalı.",
    work: "Eser ve satıcı",
    evidence,
    document: "Satış hakkı belgesinin metni",
    documentHint: "Yetkiyi veren tarafı, eseri, dijital okuma hakkını, Türkiye kapsamını ve geçerlilik süresini içermeli.",
    validUntil: "Belgenin bitiş tarihi (varsa)",
    submit: "Satış yetkisi taslağını oluştur",
    saved: "Satış yetkisi taslağı oluşturuldu; son onay bekliyor.",
  },
  approval: {
    title: "4. Satış yetkisini onayla",
    empty: "Son onay bekleyen satış yetkisi yok.",
    note: "Belge ve hak sahipliği değerlendirmesi",
    confirm: "Bu eserin dijital erişim satışı için yetkinin geçerli olduğunu doğruladım.",
    submit: "Satıcıyı ve yetkiyi onayla",
    reject: "Yetkiyi reddet",
    rejectNote: "Ret gerekçesi (yazara gönderilir)",
    rejected: "Satış yetkisi reddedildi, yazara bildirildi.",
    saved: "Satış yetkisi onaylandı; eserin satıcısı yürürlükte.",
  },
  current: {
    title: "Geçerli eser satıcıları",
    empty: "Henüz onaylı eser satıcısı yok.",
    platform: "Bu eski kayıtta satıcı İlkOku görünüyor. Kaydı iptal edip yazarı satıcı olarak onayla.",
    note: "İptal gerekçesi (yazara gönderilir)",
    confirm: "Bu eserde yeni sipariş oluşturma yetkisini kaldırmak istiyorum.",
    submit: "Satıcı yetkisini iptal et",
    saved: "Satıcı yetkisi iptal edildi. Eski siparişlerin kaydı değişmedi.",
  },
  errors: {
    incomplete: "Zorunlu alanları doldur; unvan, numara, adres ve e-posta geçerli olmalı.",
    author: "Etkin bir yazar hesabı seç.",
    taxIdentifier: "Numara geçerli değil: 11 haneli T.C. kimlik ya da 10 haneli vergi numarasını yaz.",
    minor: "Üye 18 yaşından küçük ya da yaşını bildirmemiş; satıcı olarak onaylanamaz, eserine satış yetkisi verilemez.",
    evidence: "Belgenin https ile başlayan adresini yaz.",
    note: "Notu 25 ile 1000 karakter arasında yaz.",
    unconfirmed: "Devam etmek için onay kutusunu işaretle.",
    document: "Belge metni 80 ile 20.000 karakter arasında olmalı.",
    validUntil: "Bitiş tarihi geçerli ve ileri bir tarih olmalı.",
    identity: "Bu satıcının kimliği doğrulanamadı; kayıt daha önce sonuçlanmış olabilir.",
    rights: "Satıcı doğrulanmış, eser de yayımlanmış, ücretli ve bu satıcının kendi eseri olmalı.",
    approval: "Yetki onaylanamadı: süresi dolmuş, daha önce sonuçlanmış ya da eser satıştan çekilmiş olabilir.",
    revoked: "Bu satıcı yetkisi artık geçerli değil.",
  },
};

/** Satıcı onayının yazara giden haberleri. */
/** Siparişin inceleme sayfasındaki iptal, iade ve ret formları. */
export const orderDecision = {
  title: "Sipariş kararı",
  noteLabel: "Not",
  request: { title: (date: string) => `Okur ${date} tarihinde iade istedi`, empty: "Gerekçe yazılmamış." },
  cancel: {
    title: "Siparişi iptal et",
    text: "Ödemesi tamamlanmamış sipariş kapanır, okur eseri yeniden sipariş edebilir.",
    note: { label: "Okura not", hint: "İsteğe bağlı. Bildirimde ve e-postada görünür." },
    confirm: "Bu siparişte tahsil edilmiş para olmadığını kontrol ettim.",
    submit: "Siparişi iptal et",
    saved: "Sipariş iptal edildi, okura bildirildi.",
  },
  refund: {
    title: "İade et",
    text: "Siparişin tamamı iade edilir. Okurun esere erişimi hemen kapanır, kullandığı kupon hakkı geri döner, yazara haber gider.",
    note: { label: "İade gerekçesi", hint: "Okura bildirimde ve e-postada yazılır." },
    confirm: "Okurun erişiminin kapanacağını anladım.",
    money: (amount: string) => `Okurun ödediği ${amount} tutarını ödeme kuruluşunun panelinden geri gönderdim; bu düğme para göndermez.`,
    submit: "Siparişi iade et",
    saved: "Sipariş iade edildi, okurun erişimi kapandı.",
  },
  reject: {
    title: "Talebi reddet",
    text: "Sipariş ve okurun erişimi olduğu gibi kalır.",
    note: { label: "Ret gerekçesi", hint: "Okura bildirimde ve e-postada yazılır." },
    confirm: "Talebi inceledim ve reddediyorum.",
    submit: "Talebi reddet",
    saved: "İade talebi reddedildi, okura bildirildi.",
  },
  errors: {
    missing: "Bu sipariş artık bulunamıyor.",
    changed: "Siparişin durumu değişmiş. Sayfayı yenileyip yeniden bak.",
    note: "Gerekçeyi 5 ile 300 karakter arasında yaz.",
    unconfirmed: "Devam etmek için onay kutusunu işaretle.",
  },
};

export type OrderOutcome = "cancelled" | "refunded" | "rejected";

/** Karardan sonra okura giden bildirim; iadede yazara da kısa bir haber gider. */
export const orderNews = {
  cancelled: { title: "Siparişin iptal edildi", message: (work: string) => `"${work}" siparişin iptal edildi.` },
  refunded: {
    title: "Siparişin iade edildi",
    message: (work: string) => `"${work}" siparişin iade edildi ve esere erişimin kapandı.`,
  },
  rejected: {
    title: "İade talebin sonuçlandı",
    message: (work: string) => `"${work}" siparişi için iade talebin kabul edilmedi. Eseri okumaya devam edebilirsin.`,
  },
  author: {
    title: "Bir satışın iade edildi",
    message: (work: string) => `"${work}" eserinin bir siparişi iade edildi. Ayrıntısı Gelirler sayfasında.`,
  },
};

export const sellerNews = {
  identity: {
    title: "Satıcı kimliğin onaylanmadı",
    message: (_: string, reason = "") =>
      `Satıcı kaydın incelendi, onaylanmadı. Gerekçe: ${reason} Fatura ve vergi bilgilerini düzelttikten sonra İletişim sayfasından bize yazabilirsin; kayıt yeniden incelenir.`,
  },
  approved: {
    title: "Eserin satışa açıldı",
    message: (work: string) => `${work} için satıcı onayın tamamlandı. Okurlar eseri artık edinebilir.`,
  },
  rejected: {
    title: "Satış yetkin onaylanmadı",
    message: (work: string, reason = "") => `${work} için satış yetkisi onaylanmadı. Gerekçe: ${reason}`,
  },
  revoked: {
    title: "Satıcı yetkin kaldırıldı",
    message: (work: string, reason = "") =>
      `${work} için satıcı yetkin kaldırıldı; yeni satış yapılmaz, eseri edinmiş okurlar okumaya devam eder. Gerekçe: ${reason}`,
  },
};
