/** İçerik alanının sayfaları; metin düzenleyicisinin yazıları texts.ts içindedir. */
export const overview = {
  seoTitle: "Genel bakış | İçerik",
  eyebrow: "İçerik",
  title: "Sitede ne var, ne bekliyor?",
  text: "Metinleri, görselleri ve duyuruları buradan yönet.",
  metrics: {
    drafts: "Bekleyen taslak",
    changed: "Değiştirilmiş metin",
    pages: "Yayında ek sayfa",
    messages: "Yeni mesaj",
  },
  drafts: { title: "Bekleyen taslaklar", empty: "Yayınlanmayı bekleyen taslak yok." },
  recent: { title: "Son yayınlar", empty: "Henüz bir değişiklik yayınlanmadı.", all: "Bütün geçmiş" },
  start: { title: "Neyi değiştirmek istiyorsun?" },
  columns: { text: "Metin", state: "Durum", by: "Kim", date: "Tarih" },
  unknown: "Bilinmiyor",
  schedule: "Zamanlanmış",
  waiting: "Yayınlanmayı bekliyor",
} as const;

export const pagesPage = {
  seoTitle: "Ek sayfalar | İçerik",
  eyebrow: "Site",
  title: "Ek sayfalar",
  text: "Sitede olmayan yeni bir sayfa aç: kampanya, duyuru yazısı, etkinlik. Sayfa, yayınlayana kadar görünmez.",
  create: {
    title: "Yeni sayfa",
    name: "Sayfanın başlığı",
    slug: "Adresi",
    slugHint: "ilkoku.com/ adresinden sonrası. Küçük harf, rakam ve tire: yaz-okulu",
    submit: "Sayfayı oluştur",
  },
  list: "Sayfalar",
  empty: "Henüz ek sayfa yok.",
  columns: { page: "Sayfa", state: "Durum", date: "Son değişiklik" },
  states: { draft: "Taslak", published: "Yayında", archived: "Yayından kalktı" },
  hasDraft: "Yayınlanmamış değişiklik var",
} as const;

export const pageMessages = {
  title: "Sayfaya bir başlık yaz.",
  slug: "Adreste yalnız küçük harf, rakam ve tek tire olabilir.",
  taken: "Bu adres sitenin kendi bölümlerinden birine ait. Başka bir adres seç.",
  exists: "Bu adreste zaten bir ek sayfa var.",
} as const;

export const mediaPage = {
  seoTitle: "Görseller | İçerik",
  eyebrow: "Site",
  title: "Görseller",
  text: "Buraya yüklediğin görseli metin düzenleyicisinde seçebilirsin.",
  upload: {
    title: "Görsel yükle",
    file: "Dosya",
    fileHint: "JPG, PNG, WebP ya da AVIF; en çok 3 MB. En geniş 2.400 pikselde WebP olarak saklanır.",
    name: "Adı",
    alt: "Açıklaması",
    altHint: "Görseli göremeyenler ve arama motorları için kısa bir cümle.",
    submit: "Yükle",
  },
  search: { label: "Görsel ara", submit: "Ara" },
  list: "Kitaplık",
  empty: "Kitaplıkta görsel yok.",
  used: "Kullanılıyor",
  unused: "Kullanılmıyor",
  save: "Kaydet",
  remove: "Sil",
  edit: "Düzenle",
  confirm: "Görselin geri gelmeyeceğini biliyorum.",
  noun: "görsel",
} as const;

export const mediaMessages = {
  uploaded: "Görsel yüklendi.",
  saved: "Görselin bilgileri kaydedildi.",
  removed: "Görsel silindi.",
  missing: "Görsel bulunamadı.",
  file: "Bir görsel dosyası seç.",
  size: "Dosya 3 MB'tan büyük.",
  type: "Dosya okunamadı. JPG, PNG, WebP ya da AVIF yükle.",
  title: "Görsele bir ad ver.",
  alt: "Görselin açıklamasını yaz.",
  used: "Bu görsel sitede ya da bir taslakta kullanılıyor. Önce orada değiştir.",
} as const;

export const noticesPage = {
  noPublish: "Duyuruyu yalnız yayınlama yetkisi olan hazırlar. Burada yayındaki ve eski duyuruları görebilirsin.",
  seoTitle: "Duyurular | İçerik",
  eyebrow: "Site",
  title: "Duyurular",
  text: "Yayındaki duyuru sitenin en üstünde görünür. Aynı anda en çok üç duyuru gösterilir.",
  create: "Yeni duyuru",
  edit: "Duyuruyu düzenle",
  cancel: "Yeni duyuru yaz",
  fields: {
    title: "Başlık",
    body: "Metin",
    audience: "Kim görsün?",
    level: "Türü",
    startsAt: "Başlangıç (boşsa hemen)",
    endsAt: "Bitiş (boşsa sen kaldırana kadar)",
    status: "Durumu",
  },
  timeHint: "Türkiye saati.",
  submit: "Duyuruyu kaydet",
  list: "Duyurular",
  empty: "Henüz duyuru yok.",
  columns: { notice: "Duyuru", audience: "Kime", state: "Durum", dates: "Tarih", action: "İşlem" },
  audiences: {
    all: "Herkes",
    reader: "Okurlar",
    writer: "Yazarlar",
    editor: "Editörler",
    publisher: "Yayınevleri",
  },
  levels: { info: "Bilgi", warning: "Uyarı", maintenance: "Bakım" },
  statuses: { draft: "Taslak", published: "Yayında" },
  states: { draft: "Taslak", waiting: "Zamanını bekliyor", live: "Sitede", crowded: "Sırada, görünmüyor", ended: "Bitti", archived: "Kaldırıldı" },
  from: (date: string) => `Başlangıç: ${date}`,
  to: (date: string) => `Bitiş: ${date}`,
  openAction: "Düzenle",
  archive: "Kaldır",
  remove: "Sil",
  removeQuestion: "Bu duyuru kalıcı olarak silinir. Silinsin mi?",
} as const;

export const noticeMessages = {
  deleted: "Duyuru silindi.",
  saved: "Duyuru kaydedildi.",
  archived: "Duyuru kaldırıldı.",
  missing: "Duyuru bulunamadı.",
  title: "Duyuruya en çok 180 karakterlik bir başlık yaz.",
  body: "Duyuru metnini yaz; en çok 1.200 karakter olabilir.",
  time: "Tarihi seçerek gir.",
  order: "Bitiş, başlangıçtan sonra olmalı.",
} as const;

export const messagesPage = {
  seoTitle: "Gelen mesajlar | İçerik",
  eyebrow: "Takip",
  title: "Gelen mesajlar",
  text: "İletişim sayfasındaki formdan yazılanlar. Yanıtı kendi e-postandan yazarsın; buradan yalnız takip edilir.",
  filter: { label: "Durum", all: "Açık olanlar" },
  states: { new: "Yeni", reviewing: "İlgileniliyor", resolved: "Yanıtlandı", archived: "Arşivde" },
  empty: "Bu durumda mesaj yok.",
  noSubject: "Konu yazılmamış",
  reply: "E-posta ile yanıtla",
  handled: (name: string, date: string) => `Son işlem: ${name}, ${date}`,
  move: "Durumu değiştir",
  submit: "Kaydet",
  noun: "mesaj",
} as const;

export const messageMessages = { saved: "Mesajın durumu değişti.", missing: "Mesaj bulunamadı." } as const;

export const historyPage = {
  seoTitle: "Geçmiş | İçerik",
  eyebrow: "Takip",
  title: "Geçmiş",
  text: "Siteye geçen her değişiklik burada. Eski bir sürüme dönmek için metni aç.",
  empty: "Henüz bir değişiklik yayınlanmadı.",
  columns: { text: "Metin", version: "Sürüm", by: "Kim yayınladı", date: "Tarih" },
  noun: "yayın",
} as const;

export const redirectsPage = {
  seoTitle: "Yönlendirmeler | İçerik",
  eyebrow: "Yalnız yönetici",
  title: "Yönlendirmeler",
  text: "Eski bir adresi açanı yeni sayfaya götür. Yönlendirme, sitenin hâlâ kullandığı adreslerde çalışmaz.",
  create: "Yeni yönlendirme",
  source: "Eski adres",
  target: "Yeni adres",
  hint: "İkisi de / ile başlar: /eski-sayfa",
  submit: "Kaydet",
  list: "Yönlendirmeler",
  empty: "Henüz yönlendirme yok.",
  columns: { source: "Eski adres", target: "Yeni adres", by: "Kim", action: "İşlem" },
  remove: "Kaldır",
} as const;

export const redirectMessages = {
  saved: "Yönlendirme kaydedildi.",
  removed: "Yönlendirme kaldırıldı.",
  path: "Adres / ile başlamalı; boşluk, soru işareti ya da başka site adresi içeremez.",
  taken: "Bu eski adres sitenin kendi bölümlerinden birine ait; yönlendirme orada çalışmaz.",
  page: "Bu adreste yayında bir ek sayfa var. Önce sayfayı yayından kaldır.",
  same: "Eski ve yeni adres aynı olamaz.",
  missingTarget: "Yeni adres sitede açılmıyor. Yazımını denetle.",
  replaced: (target: string) => `Yönlendirme kaydedildi. Bu eski adres daha önce ${target} sayfasına gidiyordu; yenisi geçerli.`,
  cycle: "Bu yönlendirme bir döngü oluşturuyor: yeni adres yine eskisine dönüyor.",
} as const;

export const accessPage = {
  seoTitle: "İçerik ekibi | İçerik",
  eyebrow: "Yalnız yönetici",
  title: "İçerik ekibi",
  text: "Yönetici olmayan bir üyeye içerik yetkisi ver. Taslak hazırlayan siteyi değiştiremez ve iletişim mesajlarını görmez; yayınlayan siteyi değiştirir, mesajları da yönetir.",
  create: "Yetki ver",
  email: "Üyenin e-posta adresi",
  level: "Ne yapabilsin?",
  levels: { draft: "Taslak hazırlasın", publish: "Hazırlasın ve yayınlasın" },
  submit: "Kaydet",
  list: "Yetkililer",
  empty: "Yöneticiler dışında içerik yetkisi olan yok.",
  columns: { person: "Üye", level: "Yetkisi", granted: "Veren", action: "İşlem" },
  revoked: (date: string) => `${date} tarihinde kaldırıldı`,
  revoke: "Yetkiyi kaldır",
  news: {
    title: "İçerik yetkin açıldı",
    draft: "İlkOku yönetimi sana sitenin metinlerinde taslak hazırlama yetkisi verdi. İçerik alanına Hesabım menüsünden girebilirsin.",
    publish: "İlkOku yönetimi sana sitenin metinlerini hazırlama ve yayınlama yetkisi verdi. İçerik alanına Hesabım menüsünden girebilirsin.",
    revokedTitle: "İçerik yetkin kaldırıldı",
    revokedText: "İçerik alanına erişimin sona erdi. Hazırladığın taslaklar duruyor.",
    open: "İçerik alanını aç",
  },
} as const;

export const accessMessages = {
  saved: "Yetki kaydedildi.",
  revoked: "Yetki kaldırıldı.",
  email: "Geçerli bir e-posta adresi yaz.",
  missing: "Bu e-postayla etkin bir üye bulunamadı.",
  admin: "Yöneticinin içerik yetkisi zaten tam.",
} as const;

export const settingsPage = {
  seoTitle: "Çerez ve ölçüm | İçerik",
  eyebrow: "Yalnız yönetici",
  title: "Çerez ve ölçüm",
  text: "Ziyaretçiye çıkan izin penceresi ve ziyaret ölçümü. Kaydedince bütün sitede geçerli olur.",
  consent: {
    title: "Çerez izni penceresi",
    bannerEnabled: "İzin penceresi açılsın",
    analyticsEnabled: "Ziyaretçiye ölçüm izni sorulsun",
    marketingEnabled: "Ziyaretçiye pazarlama izni sorulsun",
    consentModeEnabled: "İzin durumu Google araçlarına bildirilsin (Consent Mode)",
    rejectAllEnabled: "“Hepsini reddet” düğmesi olsun",
    policyPath: "Politika sayfasının adresi",
    retentionDays: "Seçim kaç gün hatırlansın?",
  },
  measurement: {
    title: "Ziyaret ölçümü",
    enabled: "Ziyaretler ölçülsün",
    gtmEnabled: "Google Tag Manager kullanılsın",
    gtmId: "Tag Manager kimliği (GTM-…)",
    ga4Enabled: "Google Analytics kullanılsın",
    ga4MeasurementId: "Analytics kimliği (G-…)",
    consentRequired: "İzin vermeyen ziyaretçi ölçülmesin",
    debugMode: "Deneme kipi",
  },
  submit: "Kaydet",
} as const;

export const settingsMessages = {
  saved: "Ayarlar kaydedildi.",
  invalid: "Politika adresi / ile başlamalı, süre 1–365 gün olmalı.",
  missingPolicy: "Politika adresi sitede açılmıyor. Yazımını denetle.",
  gtm: "Tag Manager için GTM- ile başlayan kimliği yaz.",
  ga4: "Analytics için G- ile başlayan kimliği yaz.",
} as const;

export const previewBar = {
  text: "Önizleme: taslaklar yalnız sana görünüyor.",
  back: "Düzenlemeye dön",
} as const;
