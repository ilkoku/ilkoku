import type { CouponOwner, OrderStatus, PaymentMethod } from "@/generated/prisma/client";

export const checkoutPage = {
  seoTitle: "Satın Alma | İlkOku",
  eyebrow: "İlkOku · Dijital eser erişimi",
  author: "Yazar",
  back: { book: "Eser sayfasına dön", other: "Geldiğin sayfaya dön" },
  steps: [
    { title: "Eser ve fiyat", text: "Eser ve indirimleri kontrol et" },
    { title: "Sözleşme ve işlem", text: "Onay ve uygun ödeme yöntemi" },
    { title: "Kütüphane ve sipariş", text: "Erişim ve sipariş dökümü" },
  ],
  owned: {
    title: "Bu eser kütüphanende",
    text: "Eserin bütün bölümleri okumana açık. Yeniden satın alman gerekmez.",
    read: "Kitabı aç",
    order: "Sipariş ayrıntısını görüntüle",
  },
  free: { title: "Bu eser ücretsiz", text: "Okumak için satın alman gerekmez." },
  form: {
    eyebrow: "Sipariş adımı",
    title: { zero: "Eser erişimi", priced: "Ödeme yöntemi" },
    text: "Eserin kilitli bölümlerini okumak için önce eseri kütüphanene eklemen gerekir. Satın alma yalnızca bu eserin dijital okuma erişimini kapsar. Fiziksel kitap gönderilmez.",
    options: "İşlem seçeneği",
    methods: {
      card: "Kredi / Banka Kartı",
      carrier: "Telefon Faturası",
      test: "Deneme Ödemesi",
    } satisfies Record<PaymentMethod, string>,
    ready: "Kullanılabilir",
    notReady: "Şu an kapalı",
    testNote: "Yalnız deneme kurulumunda görünür, para çekilmez",
    zero: { title: "0 TL", on: "Seçili · Ödeme alınmaz", off: "Bu eser için kullanılamıyor" },
    version: (version: string) => `Sürüm ${version}`,
    consent: (title: string, version: string) => `${title} (sürüm ${version}) metnini okudum ve kabul ediyorum.`,
    purchase: (work: string, total: string) =>
      `${work} eserinin dijital okuma erişimini toplam ${total} karşılığında satın almayı onaylıyorum.`,
    submit: { zero: "0 TL ile edin", priced: (total: string) => `${total} öde` },
    closed: "Satın alma kapalı",
  },
  /** Satın almanın neden yapılamadığı; ilk uyan gösterilir. */
  notices: {
    closed:
      "Bu eser henüz satın almaya açık değil. Mevcut okuma hakkın korunur, ücretli bölümler satış açılana kadar kilitli kalır.",
    terms: "Dijital içerik satın alma koşulları henüz yürürlükte değil. Yürürlüğe girmeden sipariş alınmaz.",
    seller: "Eserin satıcısı ve satış yetkisi henüz onaylanmadı. Onaylanınca satın alabilirsin.",
    payment:
      "Şu anda ödeme alınmıyor. Toplamı 0 TL'ye indiren geçerli bir kupon kodun varsa eseri ödeme yapmadan alabilirsin.",
  },
  pending: {
    text: "Bu eser için ödeme bekleyen bir siparişin var. Ödemeyi tamamladıysan sonucu birkaç dakika içinde siparişinde görürsün.",
    link: "Siparişi aç",
    cancel: "Siparişten vazgeç",
    question: "Ödemeyi tamamladıysan vazgeçme; tutar çekilmiş olabilir. Yine de bu siparişten vazgeçilsin mi?",
  },
  summary: {
    label: "Sipariş özeti",
    eyebrow: "Ödeme özeti",
    title: "Sipariş özeti",
    price: "Eser fiyatı",
    netPrice: "Eser fiyatı (KDV hariç)",
    tax: "Satış KDV'si (%20)",
    total: "Ödenecek toplam",
    seller: { name: "Satıcı", address: "Satıcı adresi", contact: "Satıcı iletişim" },
    platform: "İlkOku'nun rolü: Aracı platform",
    product: "Ürün: Eserin dijital okuma erişimi",
  },
  coupons: {
    title: "Kupon ve indirim kodları",
    text: "İlkOku veya yazar kodundan yalnızca biri kullanılabilir.",
    owners: {
      platform: { label: "İlkOku kuponu", placeholder: "İlkOku kupon kodu", discount: "İlkOku kupon indirimi" },
      author: { label: "Yazar indirim kodu", placeholder: "Yazarın verdiği kod", discount: "Yazar indirimi" },
    } satisfies Record<CouponOwner, Record<string, string>>,
    apply: "Uygula",
    remove: "Kuponu kaldır",
    closed: "Kodlar yalnız satışa açık ve fiyatı 0 TL'den yüksek eserlerde kullanılabilir.",
    invalid: "Kod geçersiz, süresi dolmuş, kullanım sınırına ulaşmış ya da bu eserde kullanılamıyor.",
    applied: (code: string) => `${code} uygulandı.`,
  },
  problems: {
    consent: "Devam etmek için satın alma koşullarını kabul etmelisin.",
    terms: "Satın alma koşulları henüz yürürlükte değil.",
    changed: "Fiyat ya da satın alma koşulları değişti. Sayfayı yenileyip yeniden dene.",
    notForSale: "Bu eser satın almaya açık değil.",
    seller: "Eserin satıcısı henüz onaylanmadı.",
    pending: "Bu eser için zaten ödeme bekleyen bir siparişin var.",
    coupon: "Kupon artık geçerli değil. Kuponu kaldırıp yeniden dene.",
    method: "Kullanılabilir bir ödeme yöntemi seç.",
    provider: "Ödeme sayfası açılamadı. Sipariş kapatıldı, ücret alınmadı; biraz sonra yeniden dene.",
  },
};

/** Tamamlanan siparişin okura giden bildirimi ve e-postası. */
export const orderNotice = {
  title: "Eser kütüphanene eklendi",
  message: (work: string) => `"${work}" siparişin tamamlandı; bütün bölümleri okuyabilirsin.`,
};

export const saleNotice = {
  title: "Eserin edinildi",
  message: (work: string) => `Bir okur "${work}" eserini edindi. Satışlarını Gelirler sayfasında görebilirsin.`,
};

export const testPaymentPage = {
  seoTitle: "Deneme Ödemesi | İlkOku",
  eyebrow: "Yalnız deneme kurulumunda",
  title: "Deneme ödemesi",
  text: "Burası gerçek bir ödeme sayfası değildir ve para çekilmez. Ödeme kuruluşundan gelecek sonucu sen seçersin.",
  order: "Sipariş",
  total: "Tutar",
  outcomes: { succeeded: "Ödemeyi onayla", failed: "Ödemeyi reddet", cancelled: "Vazgeç" },
  failure: { code: "TEST_DECLINED", message: "Deneme ödemesi reddedildi." },
};

export const orderStatus: Record<OrderStatus, string> = {
  draft: "Taslak",
  pending_payment: "Ödeme bekleniyor",
  paid: "Tamamlandı",
  failed: "Başarısız",
  cancelled: "İptal edildi",
  refunded: "İade edildi",
};

export const ordersPage = {
  seoTitle: "Ödeme Geçmişi | İlkOku",
  eyebrow: "Hesabım",
  title: "Ödeme Geçmişi",
  text: "Eser siparişlerinin tutarları ve durumları. 0 TL ile aldığın eserler için para çekilmez.",
  library: "Kütüphaneme dön",
  account: "Hesabıma dön",
  empty: {
    title: "Henüz siparişin yok",
    text: "Bir eser satın aldığında sipariş numarası, tutarı ve durumu burada görünür.",
  },
  discover: "Eserleri keşfet",
  number: "Sipariş No",
  amounts: { price: "Eser fiyatı", discount: "İndirim", total: "Toplam", status: "Durum" },
  free: "0 TL · Ödeme alınmadı",
  coupon: "Kupon",
  detail: "Sipariş ayrıntısı",
  work: "Eseri görüntüle",
};

export const orderPage = {
  seoTitle: "Sipariş Ayrıntısı | İlkOku",
  eyebrow: "Sipariş kaydı",
  title: "Sipariş ayrıntısı",
  back: "Ödeme geçmişine dön",
  state: {
    eyebrow: "1. Sipariş durumu",
    number: "Sipariş No",
    created: "Sipariş tarihi",
    paid: "Tamamlanma tarihi",
    access: "Erişim hakkı",
    active: "Etkin",
    inactive: "Etkin değil",
    read: "Eseri okumaya başla",
    locked: "Eser, ödemesi doğrulanan siparişlerde açılır.",
    refunded: "Bu sipariş iade edildi; eserin kilitli bölümleri yeniden kapandı.",
    refundedAt: "İade tarihi",
  },
  cancel: {
    title: "İade talebi",
    text: "Talebini yönetim inceler ve sonucu sana bildirir. Siparişin sonuç çıkana kadar değişmez; yasal hakların ayrıca değerlendirilir.",
    open: "İade talebi yaz",
    label: "Gerekçen",
    placeholder: "Siparişi neden iade etmek istediğini yaz.",
    submit: "Talebi gönder",
    sent: (date: string) => `Talebini ${date} tarihinde aldık. Sonucu bildirimlerinde göreceksin.`,
    rejected: "İade talebin incelendi ve kabul edilmedi. Gerekçesi bildirimlerinde yazıyor.",
    saved: "Talebini aldık. Sonucu bildirimlerinde göreceksin.",
    reason: "Gerekçeni en az 3, en çok 500 karakterle yaz.",
    repeated: "Bu sipariş için talebini daha önce aldık.",
    unavailable: "Bu sipariş için iade istenemiyor.",
    subject: (orderNo: string) => `İlkOku sipariş iptal/iade talebi — ${orderNo}`,
    body: (work: string, status: string, reason: string) =>
      `Eser: ${work}\nSipariş durumu: ${status}\nGerekçe: ${reason}`,
  },
  amounts: {
    eyebrow: "2. Ödeme özeti",
    title: "Satın alma tutarları",
    netPrice: "Eser fiyatı (KDV hariç)",
    tax: "Satış KDV'si",
    price: "Eser fiyatı",
    total: "Toplam",
    coupon: "Uygulanan kod",
    note: "Bu ekran fatura değildir. İlkOku komisyonu, stopaj ve hizmet bedeli senden ayrıca alınmaz.",
    oldNote: "Bu siparişte fiyatın içindeki KDV ayrıca kaydedilmemiş.",
  },
  parties: {
    eyebrow: "3. Satıcı ve onay",
    title: "Siparişe ait bilgiler",
    seller: "Satıcı",
    role: "Satıcının rolü",
    roles: { third_party: "Eser sahibi yazar", platform_direct: "Doğrudan satıcı" },
    platform: "İlkOku'nun rolü",
    platformRole: "Aracı platform",
    contact: "Satıcı iletişimi",
    address: "Satıcı adresi",
    missing: "Bu siparişte satıcı kaydı bulunmuyor.",
    consent: (version: string, date: string) =>
      `Dijital içerik satın alma koşullarının ${version}. sürümünü ${date} tarihinde kabul ettin.`,
  },
};
