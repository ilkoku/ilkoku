import { requestStatus, roleNames } from "@/content/account";
import {
  accessRisk,
  auditActions,
  commentStatus,
  deviceClass,
  labelsOf,
  reviewStatus,
  userStatus,
} from "@/content/admin/labels";
import { workStatus } from "@/content/writer";
import type { FilterFields } from "@/lib/admin/filters";

export const logPage = {
  seoTitle: "İşlem kayıtları | Yönetim",
  eyebrow: "Denetlenebilirlik",
  title: "İşlem kayıtları",
  text: "Sistemdeki hareketleri kullanıcıya, işleme ve tarihe göre incele.",
  list: { title: "Kayıt listesi", noun: "kayıt", empty: "İşlem kaydı bulunamadı. Süzgeçleri değiştirip yeniden dene." },
  system: { name: "Sistem", note: "Kendiliğinden yapılan işlem" },
  details: (count: number) => `${count} ayrıntı`,
  noDetails: "Ayrıntı yok",
  noAddress: "Kaydedilmedi",
};

export const logFilters = {
  kullanici: { type: "search", label: "İşlemi yapan", placeholder: "Ad, e-posta veya İlkOku kimliği" },
  islem: { type: "choice", label: "İşlem", all: "Tüm işlemler", options: auditActions },
  baslangic: { type: "date", label: "Başlangıç" },
  bitis: { type: "date", label: "Bitiş" },
} as const satisfies FilterFields;

export const auditEntities: Record<string, string> = {
  user: "Kullanıcı",
  work: "Eser",
  publisher: "Yayınevi",
  comment: "Yorum",
  chapter: "Bölüm",
  rolerequest: "Rol başvurusu",
  readingaccess: "Okuma erişimi",
  publishersubmission: "Yayınevi başvurusu",
  publisher_submission: "Yayınevi başvurusu",
  publishermembership: "Ekip üyeliği",
  publisherinvitation: "Ekip daveti",
  legalparty: "Satıcı kaydı",
  worksalesauthorization: "Satış yetkisi",
  worksellerassignment: "Eserin satıcısı",
  authorbillingprofile: "Yazarın fatura bilgisi",
  emaildelivery: "E-posta",
  ownershipstamp: "Sahiplik damgası",
  publisherdiscoveryshare: "Ekip içi öneri",
  ageverification: "Yaş bilgisi",
  adultcontentconsent: "18+ onayı",
  notificationpreference: "Bildirim tercihleri",
  contracttemplate: "Sözleşme şablonu",
  usercontract: "Sözleşme",
  order: "Sipariş",
  coupon: "Kupon",
  notice: "Duyuru",
  redirect: "Yönlendirme",
  contentpage: "Site metni",
  sitesettings: "Site ayarı",
};

/** Kayıttan ekrana çıkabilen alanlar ve adları. */
export const auditFields: Record<string, string> = {
  publicId: "İlkOku kodu",
  decision: "Karar",
  requestedRole: "İstenen rol",
  role: "Rol",
  oldRole: "Eski rol",
  newRole: "Yeni rol",
  oldStatus: "Eski durum",
  newStatus: "Yeni durum",
  from: "Önceki",
  to: "Sonraki",
  fromStatus: "Önceki durum",
  toStatus: "Sonraki durum",
  sessionsRevoked: "Oturumları kapatıldı",
  otherSessionsClosed: "Diğer oturumlar kapandı",
  changedFields: "Değişen alanlar",
  saleModel: "Satış modeli",
  previousSaleModel: "Önceki satış modeli",
  document: "Satış belgesi",
  previousDocument: "Önceki satış belgesi",
  cancelledEditorAssignments: "Kapanan editör görevi",
  withdrawnPublisherSubmissions: "Geri çekilen yayınevi başvurusu",
  kind: "Satıcı türü",
  previousStatus: "Önceki durum",
  declaredStatus: "Bildirilen durum",
  evidenceUrl: "Belge adresi",
  reviewNote: "İnceleme notu",
  reason: "Gerekçe",
  agreementVersion: "Sözleşme sürümü",
  version: "Sürüm",
  noteLength: "Not uzunluğu",
  flags: "Güvenlik işareti",
  riskScore: "Risk puanı",
  channel: "Kanal",
  template: "E-posta şablonu",
  recipientCount: "Alıcı sayısı",
};

export const accessSignals: Record<string, string> = {
  rapid_navigation: "10 dakikada çok sayıda bölüm",
  multiple_devices: "Bir saatte çok sayıda cihaz",
  network_churn: "Bir saatte çok sayıda ağ değişimi",
};

/** Kayıtlardaki kodların Türkçesi; burada olmayan değer olduğu gibi yazılır. */
export const auditValues: Record<string, string> = {
  ...accessSignals,
  ...roleNames,
  ...reviewStatus,
  ...requestStatus,
  ...workStatus,
  ...labelsOf(commentStatus),
  ...labelsOf(userStatus),
  pending: "Bekliyor",
  reviewing: "İnceleniyor",
  accepted: "Kabul edildi",
  withdrawn: "Geri çekildi",
  changes_requested: "Düzeltme istendi",
  free: "Ücretsiz",
  paid: "Ücretli",
  invoicing: "Fatura",
  non_invoicing: "Gider pusulası",
  individual: "Gerçek kişi",
  organization: "Tüzel kişi",
  email: "E-posta",
  internal: "Ekip içi",
};

export const securityPage = {
  seoTitle: "Okuma güvenliği | Yönetim",
  eyebrow: "Eser koruması",
  title: "Okuma güvenliği",
  text: "Bölüm erişimlerini, cihaz türlerini ve incelenmesi gereken davranışları, kişisel teknik verileri göstermeden izle.",
  log: "Güvenlik kayıtları",
  privacy: {
    title: "Gizlilik koruması etkin",
    text: "Bu kayıtlarda IP adresi, tarayıcı bilgisi, e-posta, çerez ve oturum anahtarı açık haliyle tutulmaz. İşaretler yalnız inceleme içindir; hiçbiri okurun erişimini kendiliğinden kesmez.",
  },
  list: { title: "Erişim kayıtları", noun: "kayıt", empty: "Okuma kaydı bulunmuyor. Okurlar bölüm açtıkça burada görünür." },
  window: "15 dakikalık okuma aralığı",
  calm: "Olağandışı işaret yok",
  unknownSignal: "Tanınmayan işaret",
  session: { none: "Oturum kapanmış", open: "Oturumu açık", expired: "Oturumun süresi dolmuş" },
};

export const securityFilters = {
  arama: { type: "search", label: "Okur veya eser", placeholder: "Ad, e-posta, üye ya da eser kodu" },
  risk: { type: "choice", label: "Durum", options: labelsOf(accessRisk) },
  cihaz: { type: "choice", label: "Cihaz türü", options: deviceClass },
  baslangic: { type: "date", label: "Başlangıç" },
} as const satisfies FilterFields;

export const settingsPage = {
  seoTitle: "Ayarlar | Yönetim",
  eyebrow: "Sistem görünümü",
  title: "Ayarlar",
  text: "Sitenin bağlantılarının ve koruma anahtarlarının hazır olup olmadığını gör. Gizli değerler gösterilmez.",
  ready: "Hazır",
  missing: "Ayar gerekli",
  checks: {
    database: { title: "Veritabanı", ready: "Veritabanına bağlanıldı, sorgu çalışıyor." },
    address: {
      title: "Site adresi",
      ready: "E-postalardaki bağlantıların açtığı adres tanımlı.",
      missing: "APP_URL boş; e-postalardaki bağlantılar ilkoku.com adresini açar.",
    },
    mail: {
      title: "E-posta gönderimi",
      ready: "E-postalar gerçekten gönderiliyor.",
      missing: "Deneme düzeni: e-posta kimseye gitmez, .posta klasörüne yazılır.",
    },
    reading: {
      title: "Okuma koruması",
      ready: "Cihaz ve ağ değişimi anahtarlı özetle izleniyor.",
      missing: "READING_ACCESS_HASH_SECRET en az 64 karakter olmalı; boşken cihaz ve ağ değişimi izlenmez.",
    },
  },
  policy: {
    title: "Anahtar kuralları",
    items: [
      "Her koruma anahtarı diğerlerinden farklı ve rastgele üretilir.",
      "Gizli değerler ekran görüntüsünde ya da depodaki bir dosyada paylaşılmaz.",
      "Bir bağlantının şifresi değişince sitenin ayarı da aynı anda güncellenir.",
      "Değişiklikten sonra site yeniden kurulur ve giriş, okuma, e-posta denenir.",
    ],
  },
  platform: "Platform bilgileri",
};
