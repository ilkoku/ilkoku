import { roleNames } from "@/content/account";
import type { FilterFields } from "@/lib/admin/filters";

import { labelsOf, userStatus } from "./labels";

const accountStatus = { type: "choice", label: "Hesap durumu", all: "Tüm durumlar", options: labelsOf(userStatus) } as const;

export const people = {
  noUsername: "kullanıcı adı yok",
  noLogin: "Henüz giriş yapmadı",
  saveRole: "Rolü kaydet",
  saveStatus: "Durumu kaydet",
  statusOf: (name: string) => `${name} hesap durumu`,
  roleOf: (name: string) => `${name} rolü`,
  statusSaved: "Hesap durumu kaydedildi.",
  sessionsClosed: "Hesap durumu kaydedildi, açık oturumları kapatıldı.",
  soldWorks: (count: number) =>
    `Hesap durumu kaydedildi, açık oturumları kapatıldı. Bu yazarın satılmış ${count} eseri var: sayfası kapandı, satın alan okurlar okumaya devam edebilir.`,
  roleSaved: "Rol kaydedildi.",
  /** Rolü değişen üyeye giden bildirim. */
  roleNews: (role: string) => ({
    title: "Hesap rolün değişti",
    message: `İlkOku yönetimi hesap rolünü “${role}” yaptı. Menün ve açabildiğin sayfalar buna göre değişti. Soruların için destek@ilkoku.com adresine yazabilirsin.`,
  }),
  soldRole: (count: number) =>
    `Rol kaydedildi. Bu üyenin satılmış ${count} eseri var: sayfası kapandı, satın alan okurlar okumaya devam edebilir. Yeniden yazar yaparsan sayfa açılır.`,
  questions: {
    role: "Yazar rolü kalkınca bu üyenin yayındaki eserlerinin sayfaları kapanır. Yeniden yazar yaparsan açılır. Rol değişsin mi?",
    suspended: "Hesap askıya alınınca üyenin oturumları kapanır; yazarsa eserlerinin sayfaları da kapanır. Devam edilsin mi?",
    disabled: "Hesap kapanınca üye giriş yapamaz; yazarsa eserlerinin sayfaları da kapanır. Hesap kapatılsın mı?",
  },
  messages: {
    missing: "Kullanıcı bulunamadı.",
    ownStatus: "Kendi hesabını kapatamaz ya da askıya alamazsın.",
    lastAdmin: "Son etkin yöneticinin hesabı kapatılamaz.",
    ownRole: "Kendi rolünü buradan değiştiremezsin.",
    lockedRole: "Bu rol buradan değiştirilemez; editör ve yayınevi rolleri başvuru onayıyla verilir.",
  },
};

export const usersPage = {
  seoTitle: "Kullanıcılar | Yönetim",
  eyebrow: "Kullanıcı merkezi",
  title: "Kullanıcılar",
  text: "İlkOku kimliği, rolü, hesap durumu ve son hareketiyle bütün üyeleri tek listede yönet.",
  list: {
    eyebrow: "Kullanıcı yönetimi",
    title: "Üyeler, roller ve durumlar",
    noun: "kullanıcı",
    empty: "Bu süzgeçlere uyan kullanıcı yok.",
  },
};

export const userFilters = {
  arama: { type: "search", label: "Kullanıcı ara", placeholder: "IKO kimliği, ad, e-posta veya kullanıcı adı" },
  rol: { type: "choice", label: "Rol", all: "Tüm roller", options: roleNames },
  durum: accountStatus,
} as const satisfies FilterFields;

export const userPage = {
  seoTitle: "Kullanıcı profili | Yönetim",
  eyebrow: "Kullanıcı profili",
  text: (publicId: string) => `${publicId} kimliğine bağlı hesap, rol ve platform geçmişi.`,
  back: "← Kullanıcılara dön",
  account: { eyebrow: "Hesap", title: "Kimlik ve profil bilgileri" },
  roles: { eyebrow: "Rol", title: "Başvuru ve rol geçmişi", empty: "Rol başvurusu bulunmuyor." },
  works: { eyebrow: "Yazar faaliyeti", title: "Eserler", empty: "Kullanıcının yazdığı eser bulunmuyor." },
  comments: { eyebrow: "Okuyucu faaliyeti", title: "Yorum yaptığı eserler", empty: "Kullanıcının yorumu bulunmuyor." },
  reading: { eyebrow: "Okuma geçmişi", title: "Okuduğu eserler", empty: "Okuma geçmişi bulunmuyor." },
  favorites: { eyebrow: "Okuyucu tercihleri", title: "Favori eserler", empty: "Favori eser bulunmuyor." },
  reviews: { eyebrow: "Editör faaliyeti", title: "İnceleme görevleri", empty: "Editör görevi bulunmuyor." },
  memberships: { eyebrow: "Yayınevi", title: "Üyelikler", empty: "Yayınevi üyeliği bulunmuyor." },
  applications: { eyebrow: "Yayınevi", title: "Başvurular", empty: "Yayınevi başvurusu bulunmuyor." },
  activity: { eyebrow: "Sistem geçmişi", title: "Son hareketler", empty: "İşlem kaydı bulunmuyor." },
};

export const writersPage = {
  seoTitle: "Yazarlar | Yönetim",
  eyebrow: "Topluluk yönetimi",
  title: "Yazarlar",
  text: "Yazarların üretim durumunu, eserlerini ve platform etkinliğini tek ekrandan yönet.",
  links: {
    roles: "Rol talepleri",
    works: "Eserleri incele",
    tax: "Vergi / belge incelemesi",
    commission: "Komisyon yönetimi",
  },
  list: {
    eyebrow: "Yazar dizini",
    title: "Tüm yazarlar",
    noun: "yazar",
    empty: "Yazar bulunamadı. Süzgeçleri değiştirip yeniden dene.",
  },
};

export const writerFilters = {
  arama: { type: "search", label: "Yazar ara", placeholder: "Ad, e-posta veya kullanıcı adı" },
  durum: accountStatus,
  eser: {
    type: "choice",
    label: "Eser durumu",
    all: "Tüm yazarlar",
    options: { var: "Eseri olanlar", yok: "Eseri olmayanlar" },
  },
  dogrulama: { type: "choice", label: "E-posta doğrulama", options: { var: "Doğrulananlar", yok: "Bekleyenler" } },
  uyelik: { type: "choice", label: "Üyelik", options: { premium: "Premium", standart: "Standart" } },
  sira: {
    type: "choice",
    label: "Sıralama",
    all: "Son giriş (en yeni)",
    options: { yeni: "En yeni kayıt", eski: "En eski kayıt", eser: "En çok eser" },
  },
} as const satisfies FilterFields;

export const readersPage = {
  seoTitle: "Okuyucular | Yönetim",
  eyebrow: "Okuyucu ağı",
  title: "Okuyucular",
  text: "Okuma ilerlemesini, yorumları, favorileri ve hesap durumlarını izle.",
  list: { title: "Okuyucu listesi", noun: "okuyucu", empty: "Bu süzgeçlere uyan okuyucu yok." },
  notStarted: "Henüz okumaya başlamadı",
};

export const readerFilters = {
  arama: { type: "search", label: "Okuyucu ara", placeholder: "IKO kimliği, ad veya e-posta" },
  durum: accountStatus,
  hareket: {
    type: "choice",
    label: "Okuyucu hareketi",
    all: "Tüm hareketler",
    options: { okuyor: "Okumaya devam ediyor", bitirdi: "Eser tamamladı", yorum: "Yorum yaptı", favori: "Favorisi var" },
  },
} as const satisfies FilterFields;

export const readerPage = {
  seoTitle: "Okuyucu kaydı | Yönetim",
  eyebrow: "Okuyucu kaydı",
  back: "Okuyuculara dön",
  account: "Okuyucu bilgileri",
  reading: "Okuma hareketleri",
  comments: { eyebrow: "Okuyucu hareketleri", title: "Yorum Geçmişi", empty: "Bu okuyucunun yorumu bulunmuyor." },
};

export const editorsPage = {
  seoTitle: "Editörler | Yönetim",
  eyebrow: "Editoryal ağ",
  title: "Editörler",
  text: "Onaylanmış editörleri ve inceleme sayılarını görüntüle.",
  pending: (count: number) => `${count} bekleyen başvuru`,
  list: {
    title: "Editör listesi",
    noun: "editör",
    empty: "Editör bulunamadı. Onay bekleyen adaylar bu listede yer almaz.",
  },
};

export const editorFilters = {
  arama: { type: "search", label: "Editör ara", placeholder: "Ad, e-posta veya kullanıcı adı" },
  durum: accountStatus,
} as const satisfies FilterFields;

export const editorPage = {
  seoTitle: "Editör kaydı | Yönetim",
  eyebrow: "Editör kaydı",
  back: "Editörlere dön",
  profile: "Mesleki profil",
  roles: { title: "Rol geçmişi", empty: "Rol geçmişi yok." },
  reviews: { title: "Son inceleme görevleri", empty: "İnceleme görevi bulunmuyor." },
};
