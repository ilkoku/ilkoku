import { roleNames } from "@/content/account";
import type { UserContractStatus } from "@/generated/prisma/client";
import type { TargetRole, TemplateStatus, TransitionName } from "@/lib/contracts/templates";
import type { FilterFields } from "@/lib/admin/filters";

import { labelsOf, type State } from "./labels";
import { adminPaths } from "./navigation";

const root = adminPaths.legal;
const contracts = `${root}/sozlesmeler`;
const templates = `${root}/sablonlar`;

export const contractPaths = {
  overview: root,
  contracts,
  tracking: `${contracts}/takip`,
  notifications: `${contracts}/bildirimler`,
  publishing: `${root}/yayin-sozlesmeleri`,
  templates,
  newTemplate: `${templates}/yeni`,
  approvals: `${templates}/onaylar`,
  sources: `${templates}/taslaklar`,
  review: `${templates}/inceleme`,
  legal: `${templates}/hukuk-paketi`,
  siteTexts: `${root}/yasal-metinler`,
};

export const contractTabs = {
  label: "Sözleşme sayfaları",
  links: [
    { label: "Gönderim", href: contractPaths.contracts },
    { label: "Takip", href: contractPaths.tracking },
    { label: "Bildirimler", href: contractPaths.notifications },
  ],
};

export const templateTabs = {
  label: "Şablon sayfaları",
  links: [
    { label: "Şablonlar", href: contractPaths.templates },
    { label: "Hukukçu onayları", href: contractPaths.approvals },
    { label: "İnceleme masası", href: contractPaths.review },
    { label: "Hukuk paketi", href: contractPaths.legal },
    { label: "Kaynak taslaklar", href: contractPaths.sources },
  ],
};

export const targetRole: Record<TargetRole, string> = { any: "Tüm roller", ...roleNames };

const workingStatus: Record<Exclude<TemplateStatus, "soft">, State> = {
  draft: { label: "Taslak", tone: "plain" },
  review: { label: "İncelemede", tone: "wait" },
  approved: { label: "Onaylı", tone: "calm" },
  active: { label: "Yürürlükte", tone: "good" },
};

export const templateStatus: Record<TemplateStatus, State> = {
  soft: { label: "Kaynak taslak", tone: "plain" },
  ...workingStatus,
};

export const sentStatus: Record<UserContractStatus, State> = {
  draft: { label: "Taslak", tone: "plain" },
  sent: { label: "Gönderildi", tone: "wait" },
  viewed: { label: "Görüntülendi", tone: "calm" },
  accepted: { label: "Kabul edildi", tone: "good" },
  rejected: { label: "Reddedildi", tone: "bad" },
  cancelled: { label: "İptal edildi", tone: "plain" },
};

export const versionText = (version: number) => `Sürüm ${version}`;

export const contractsOverview = {
  seoTitle: "Sözleşmeler | Hukuk yönetimi",
  eyebrow: "Hukuk yönetimi",
  title: "Sözleşmeler",
  text: "Şablonları hazırla, rol ve kullanıcı seçerek sözleşme gönder; görüntüleme, kabul, ret ve iptal geçmişini tek yerden izle.",
  links: { newTemplate: "Yeni şablon", tracking: "Takibi aç" },
  metrics: {
    templates: "Gönderilebilir şablon",
    manual: "Gönderilen sözleşme",
    waiting: "Yanıt bekliyor",
    accepted: "Kabul edildi",
    rejected: "Reddedildi",
    registration: "Kayıtta kabul edilen",
  },
  send: {
    eyebrow: "Sözleşme gönderimi",
    title: "Kullanıcıyı ve şablonu seç, metni gör, gönder",
    text: "Metin gönderildiği anda sabitlenir; şablon sonradan değişse de gönderilen kopya değişmez.",
    role: "Rol",
    search: "Kullanıcı ara",
    searchPlaceholder: "Ad veya e-posta",
    recipient: "Kullanıcı",
    recipientEmpty: "Kullanıcı seç",
    recipientCount: (count: number) => `${count} etkin kullanıcı`,
    template: "Sözleşme şablonu",
    templateEmpty: "Şablon seç",
    templateHint: "Yalnız yürürlükteki ve seçilen role uygun şablonlar görünür.",
    noTemplate: "Bu rol için gönderilebilir şablon yok. Önce bir şablonu inceleyip yürürlüğe al.",
    work: "İlgili eser — isteğe bağlı",
    workEmpty: "Eser bağlantısı yok",
    workHint: "Yazar seçildiğinde yalnız o yazarın eserleri görünür.",
    note: "Yönetim notu — isteğe bağlı",
    notePlaceholder: "Bu gönderime özel açıklama…",
    noteHint: "Kullanıcı bu notu sözleşmenin yanında görür.",
    duplicate: {
      title: "Bu sözleşme zaten yanıt bekliyor.",
      text: "Aynı kullanıcı, şablon ve eser için ikinci bir sözleşme gönderilemez.",
      open: "Bekleyen sözleşmeyi aç",
    },
    preview: "Gönderim önizlemesi",
    previewEmpty: "Metni görmek için kullanıcı ve şablon seç.",
    confirmation: "Alıcıyı, şablonu, varsa eseri ve metni kontrol ettim.",
    submit: "Sözleşmeyi gönder",
  },
  recent: {
    eyebrow: "Son gönderimler",
    title: "Gönderilen sözleşmeler",
    empty: "Henüz sözleşme gönderilmedi.",
  },
  errors: {
    unconfirmed: "Göndermeden önce kontrol kutusunu işaretlemelisin.",
    recipient: "Seçilen kullanıcı artık etkin değil.",
    template: "Seçilen şablon artık gönderilemiyor.",
    role: "Şablon bu kullanıcının rolüne uygun değil.",
    work: "Seçilen eser bu kullanıcı için kullanılamıyor.",
    note: "Yönetim notu en fazla 5000 karakter olabilir.",
    duplicate: "Bu kullanıcı, şablon ve eser için yanıt bekleyen bir sözleşme var.",
  },
};

export const trackingFilters = {
  akis: {
    type: "choice",
    label: "Durum",
    all: "Bütün gönderimler",
    options: {
      waiting: "Yanıt bekleyenler",
      accepted: "Kabul edilenler",
      rejected: "Reddedilenler",
      cancelled: "İptal edilenler",
      registration: "Kayıtta kabul edilenler",
    },
  },
  arama: { type: "search", label: "Ara", placeholder: "Kullanıcı, e-posta, eser veya sözleşme" },
} satisfies FilterFields;

export const trackingPage = {
  seoTitle: "Sözleşme takibi | Yönetim",
  eyebrow: "Sözleşme takibi",
  title: "Takip",
  text: "Gönderilen sözleşmelerin görüntülenmesini, yanıtını ve hatırlatmalarını izle. Üyelik sırasında kabul edilen temel sözleşme ayrı süzgeçtedir.",
  metrics: { unopened: "Henüz açılmadı", reminded: "Hatırlatma yapıldı", cancelled: "İptal edildi" },
  list: { title: "Sözleşmeler", noun: "kayıt", empty: "Bu süzgeçte sözleşme yok." },
  sources: { manual: "Yönetim gönderdi", registration: "Üyelik sırasında kabul edildi" },
  unopened: "Henüz açılmadı",
  waiting: (days: number) => (days === 0 ? "Bugün gönderildi" : `${days} gündür bekliyor`),
  reminders: (count: number) => `${count} hatırlatma`,
};

export const sentContractPage = {
  seoTitle: "Sözleşme | Yönetim",
  eyebrow: "Gönderilen sözleşme",
  back: "Takibe dön",
  facts: {
    source: "Kaynak",
    template: "Şablon",
    role: "Rol",
    work: "Eser",
    sentBy: "Gönderen",
    sentAt: "Gönderim",
    viewedAt: "Görüntülenme",
    respondedAt: "Yanıt",
  },
  document: { eyebrow: "Değişmez kopya", title: "Sözleşme metni" },
  adminNote: "Yönetim notu",
  responseNote: "Kullanıcının notu",
  history: { eyebrow: "Geçmiş", title: "İşlem geçmişi", empty: "Kayıtlı işlem yok.", reason: "Gerekçe", system: "Sistem" },
  reminder: {
    title: "Yanıt hatırlatması",
    text: "Kullanıcıya bildirim ve sözleşme bağlantısını içeren bir e-posta gider. Günde bir kez gönderilebilir.",
    confirmation: "Sözleşmenin hâlâ yanıt beklediğini kontrol ettim.",
    submit: "Hatırlatma gönder",
    sent: "Hatırlatma gönderildi.",
    partial: "Bildirim oluşturuldu ama e-posta gönderilemedi.",
  },
  cancel: {
    title: "Sözleşmeyi iptal et",
    text: "Kullanıcı artık yanıt veremez; kayıt ve geçmişi korunur.",
    reason: "İptal gerekçesi — isteğe bağlı",
    confirmation: "Bu sözleşmenin iptal edilmesini onaylıyorum.",
    submit: "Sözleşmeyi iptal et",
    saved: "Sözleşme iptal edildi.",
  },
  errors: {
    unconfirmed: "Devam etmeden önce onay kutusunu işaretlemelisin.",
    notFound: "Sözleşme bulunamadı.",
    closed: "Bu sözleşme artık yanıt beklemiyor.",
    recipient: "Sözleşmenin alıcısı artık etkin değil.",
    reminded: "Bu sözleşme için bugün zaten hatırlatma gönderildi.",
    reason: "Gerekçe en fazla 1000 karakter olabilir.",
  },
};

export const contractEvents: Record<string, string> = {
  sent: "Yönetim gönderdi",
  viewed: "Kullanıcı görüntüledi",
  accepted: "Kullanıcı kabul etti",
  rejected: "Kullanıcı reddetti",
  cancelled: "Yönetim iptal etti",
  reminder_requested: "Hatırlatma gönderildi",
  reminder_email_sent: "Hatırlatma e-postası gitti",
  reminder_email_failed: "Hatırlatma e-postası gönderilemedi",
};

/** Kullanıcının bildirimlerine düşen kayıtlar. */
export const contractNotices = {
  sent: (title: string) => ({
    title: "Yeni sözleşme",
    message: `“${title}” inceleme ve yanıtın için gönderildi.`,
  }),
  reminder: (title: string) => ({
    title: "Sözleşme hatırlatması",
    message: `“${title}” yanıtını bekliyor.`,
  }),
  cancelled: (title: string) => ({
    title: "Sözleşme iptal edildi",
    message: `“${title}” yönetim tarafından iptal edildi.`,
  }),
};

export const templateFilters = {
  durum: { type: "choice", label: "Durum", options: labelsOf(workingStatus) },
  rol: { type: "choice", label: "Hedef rol", options: targetRole },
} satisfies FilterFields;

export const templatesPage = {
  seoTitle: "Sözleşme şablonları | Yönetim",
  eyebrow: "Şablon kütüphanesi",
  title: "Şablonlar",
  text: "Bir şablon taslak, inceleme ve onay aşamalarından geçip yürürlüğe alındıktan sonra gönderilebilir.",
  create: "Yeni şablon",
  list: { title: "Şablonlar", noun: "şablon", empty: "Bu süzgeçte şablon yok." },
  noDescription: "Açıklama yok",
};

export const templatePage = {
  seoTitle: "Sözleşme şablonu | Yönetim",
  eyebrow: "Şablon kütüphanesi",
  back: "Şablonlara dön",
  backToSources: "Kaynak taslaklara dön",
  stage: {
    eyebrow: "Aşama",
    title: "Şablonun durumu",
    label: "Şablonun aşamaları",
    facts: {
      approvedBy: "Onaylayan",
      approvedAt: "Onay",
      activatedAt: "Yürürlük",
      source: "Kaynak",
      updatedAt: "Son güncelleme",
    },
    noSource: "Doğrudan yazıldı",
    text: "Metin, başlık, açıklama ya da rol değişince sürüm artar; onaylı ve yürürlükteki şablon yeniden incelemeye döner. Gönderilmiş sözleşmeler etkilenmez.",
  },
  transitions: {
    submit: "İncelemeye gönder",
    withdraw: "Taslağa geri al",
    activate: "Yürürlüğe al",
    deactivate: "Yürürlükten kaldır",
  } satisfies Record<TransitionName, string>,
  questions: {
    activate: "Bu metin yürürlüğe girince ilgili üyeler bu sürümü görür ve kabul eder. Yürürlüğe alınsın mı?",
    deactivate: "Yürürlükten kalkınca bu metne bağlı işlemler durur; yeniden yürürlüğe alınana kadar kimse kabul edemez. Kaldırılsın mı?",
  } as Partial<Record<TransitionName, string>>,
  changed: {
    submit: "Şablon incelemeye gönderildi.",
    withdraw: "Şablon taslağa döndü.",
    activate: "Şablon yürürlüğe alındı.",
    deactivate: "Şablon yürürlükten kaldırıldı.",
  } satisfies Record<TransitionName, string>,
  remove: {
    submit: "Taslağı sil",
    question: "Bu taslak kalıcı olarak silinir. Silinsin mi?",
    refused: "Yalnız yöneticinin açtığı, hiç onaylanmamış ve gönderilmemiş taslak silinebilir.",
  },
  registration:
    "Bu metni her yeni üye kayıt olurken kabul eder. Yürürlükten kalkarsa ya da metni değişip yeniden incelemeye dönerse, yeniden yürürlüğe alınana kadar yeni üye kaydı yapılamaz.",
  placeholder:
    "Metin henüz çalışma taslağı. Satın alma koşullarının son hâli yazılmadan şablon onaylanamaz, yürürlüğe alınamaz ve satın alma açılamaz.",
  approval: {
    eyebrow: "Yönetici onayı",
    title: (version: number) => `Sürüm ${version} onayı`,
    text: "Onay yalnız bu sürüm için geçerlidir ve notuyla birlikte saklanır. Bu kayıt hukukçu görüşü yerine geçmez.",
    waiting: "Onay, şablon incelemedeyken verilir.",
    note: "Onay notu",
    placeholder: "Bu sürümü neden ve hangi kapsamda onayladığını yaz.",
    confirmation: "Metni okudum ve bu sürümü yönetici yetkimle onaylıyorum.",
    submit: "Şablonu onayla",
    saved: "Şablon onaylandı. Göndermek için yürürlüğe al.",
    history: "Onay ve inceleme kayıtları",
    kinds: { admin_approval: "Yönetici onayı", legal_review: "Hukukçu incelemesi", product_owner_decision: "Ürün kararı" },
  },
  source: {
    eyebrow: "Kaynak taslak",
    title: "Bu metin doğrudan gönderilemez",
    text: "Kullanmak için şablon kütüphanesinde bir çalışma kopyası oluştur; kaynak metin değişmeden kalır.",
    convert: "Çalışma kopyası oluştur",
    open: "Çalışma kopyasını aç",
    description: (code: string) => `${code} kaynak taslağından oluşturulan çalışma şablonu.`,
  },
  form: {
    create: { eyebrow: "Yeni şablon", title: "Sözleşme şablonu oluştur", submit: "Taslak olarak oluştur" },
    edit: {
      eyebrow: "Metin",
      title: "Şablonu düzenle",
      submit: "Değişiklikleri kaydet",
      question:
        "Bu şablon yürürlükte. Kaydedince hemen yürürlükten kalkar ve incelemeye döner; yeni sürüm onaylanıp yürürlüğe alınana kadar bu metne bağlı işlemler (üyelik onayı, satın alma, sözleşme gönderimi) durur. Kaydedilsin mi?",
    },
    code: "Şablon kodu",
    codeHint: "Büyük harf, rakam ve alt çizgi. Sonradan değiştirilemez; SOFT_ ile başlayamaz.",
    role: "Hedef rol",
    title: "Başlık",
    description: "Kısa açıklama",
    body: "Sözleşme metni",
    bodyHint: "Gönderilirken doldurulan alanlar: {{ad_soyad}}, {{eposta}}, {{rol}}, {{tarih}}, {{eser}}",
    saved: "Şablon kaydedildi.",
    unchanged: "Değişiklik yok.",
  },
  errors: {
    notFound: "Şablon bulunamadı.",
    transition: "Şablonun aşaması bu işleme uygun değil. Sayfayı yenileyip yeniden dene.",
    changed: "Şablon bu arada değişti. Sayfayı yenileyip yeniden dene.",
    unconfirmed: "Onaylamadan önce kutuyu işaretlemelisin.",
    note: "Onay notu 10 ile 5000 karakter arasında olmalı.",
    code: "Şablon kodu en az 3 karakter olmalı; büyük harfle başlamalı, yalnız büyük harf, rakam ve alt çizgi içermeli.",
    reserved: "SOFT_ ile başlayan kodlar kaynak taslaklara ayrılmıştır.",
    taken: "Bu kodla bir şablon zaten var.",
    role: "Geçerli bir hedef rol seç.",
    title: "Başlık 1 ile 220 karakter arasında olmalı.",
    description: "Açıklama en fazla 500 karakter olabilir.",
    fields: (fields: string) =>
      `Metindeki ${fields} alanı tanınmıyor. Yalnız {{ad_soyad}}, {{eposta}}, {{rol}}, {{tarih}} ve {{eser}} doldurulur.`,
    body: "Sözleşme metni 1 ile 100.000 karakter arasında olmalı.",
  },
};

export const sourcesPage = {
  seoTitle: "Kaynak taslaklar | Yönetim",
  eyebrow: "Başlangıç metinleri",
  title: "Kaynak taslaklar",
  text: "Yazar, editör ve yayınevi süreçleri için hazırlanmış başlangıç metinleri. Son hâlini almış ya da imzaya hazır sözleşme değildir.",
  notice:
    "Telif devri, lisans süresi, bölge, münhasırlık, telif oranı, avans, baskı adedi ve ödeme koşulları kesinleşmeden bu metinlerden yayın sözleşmesi üretilemez.",
  metrics: { total: "Kaynak taslak", converted: "Çalışma kopyası olan", active: "Kopyası yürürlükte olan" },
  list: { title: "Taslaklar", empty: "Kaynak taslak yok." },
  noCopy: "Kopyası yok",
};

export const reviewPage = {
  seoTitle: "Sözleşme inceleme | Yönetim",
  eyebrow: "Yürürlük öncesi",
  title: "İnceleme masası",
  text: "Çalışma şablonlarının özeti, hukukçuya sorulacak konular ve verilmiş ürün kararları. Kararın verilmiş olması onay yerine geçmez; her sürüm ayrıca onaylanır.",
  legalLink: "Hukuk paketini aç",
  metrics: {
    templates: "Çalışma şablonu",
    questions: "Hukukçuya sorulacak konu",
    decisions: "Verilmiş karar",
    active: "Yürürlükte",
  },
  list: { title: "Şablonlar", empty: "Çalışma şablonu yok." },
  legal: "Hukukçuya sorulacaklar",
  decided: "Verilmiş kararlar",
  notes: "Notları göster",
  noReview: "Bu şablon için inceleme notu yazılmadı.",
  noDecision: "Bu şablon için ayrıca karar gerekmedi.",
};

export const legalPage = {
  seoTitle: "Hukuk inceleme paketi | Yönetim",
  eyebrow: "Hukukçu için",
  title: "Hukuk paketi",
  text: "Çalışma şablonlarının tam metinleri, sürümleri ve incelenecek konuları tek sayfada. Yalnız okunur; yazdırabilir ya da PDF olarak kaydedebilirsin.",
  print: "Yazdır veya PDF kaydet",
  index: "Belge dizini",
  open: "Şablonu aç",
};

export const contractNotificationsPage = {
  seoTitle: "Sözleşme bildirimleri | Yönetim",
  eyebrow: "Sözleşme yanıtları",
  title: "Bildirimler",
  text: "Gönderdiğin sözleşmelere verilen yanıtlar.",
  list: { title: "Son bildirimler", empty: "Henüz sözleşme bildirimi yok." },
};
