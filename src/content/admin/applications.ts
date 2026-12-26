import type { FilterFields } from "@/lib/admin/filters";

export const rolesPage = {
  seoTitle: "Rol ve yetkiler | Yönetim",
  eyebrow: "İlkOku yönetim merkezi",
  title: "Rol ve yetkiler",
  text: "Rol başvurularını geçmişiyle birlikte incele ve karara bağla. Yayınevi onayında başvuran, yayınevinin sahibi olarak ekibe eklenir.",
  list: {
    eyebrow: "Onay merkezi",
    title: "Rol başvuruları",
    empty: "Başvuru bulunamadı. Süzgeçleri değiştirip yeniden dene.",
  },
  details: "Ayrıntıları görüntüle",
  resubmitted: "Düzeltip yeniden gönderdi",
  company: { missing: "Kurumsal bilgiler eksik. Başvuran, Hesabım sayfasından tamamlamalı." },
  history: { title: "Önceki rol başvuruları", empty: "Daha önce rol başvurusu bulunmuyor.", noNote: "Yönetici notu yok." },
  unsupported: "Bu rol başvuruyla verilmiyor; başvuru yalnız görüntülenebilir.",
};

export const requestFilters = {
  arama: { type: "search", label: "Kullanıcı veya e-posta", placeholder: "Ad, e-posta veya kullanıcı adı" },
  durum: {
    type: "choice",
    label: "Başvuru durumu",
    options: { pending: "Bekleyen", correction: "Düzeltme beklenen", approved: "Onaylanan", rejected: "Reddedilen" },
  },
  rol: {
    type: "choice",
    label: "İstenen rol",
    all: "Tüm roller",
    options: { editor: "Editör", publisher: "Yayınevi", writer: "Yazar" },
  },
} as const satisfies FilterFields;

export const decisionForms = {
  approve: {
    title: "Onay",
    note: { label: "Yönetici notu (isteğe bağlı)", placeholder: "Onay notu veya kısa değerlendirme…" },
    confirm: "Onay kararını ve rol değişikliğini teyit ediyorum.",
    submit: "Onayla",
    success: "Başvuru onaylandı, kullanıcının rolü güncellendi.",
    publisher: {
      label: "Yayınevi bağlantısı",
      create: (name: string) => `Yeni yayınevi oluştur: ${name}`,
      existing: "Var olan yayınevine bağla",
      hint: "Kullanıcı, seçilen yayınevinin sahibi olarak ekibe eklenir.",
      incomplete:
        "Kurumsal başvuru tamamlanmadan onay verilemez. Düzeltme istenmişse başvuranın yeniden göndermesi beklenir.",
    },
  },
  correct: {
    title: "Düzeltme",
    note: { label: "Düzeltme açıklaması", placeholder: "Eksik veya düzeltilmesi gereken bilgileri açıkla…" },
    confirm: "Düzeltme isteğini teyit ediyorum.",
    submit: "Düzeltme İste",
    success: "Düzeltme isteği kullanıcıya bildirildi.",
  },
  reject: {
    title: "Ret",
    note: { label: "Ret gerekçesi", placeholder: "Başvurunun neden reddedildiğini yaz…" },
    confirm: "Ret kararını teyit ediyorum.",
    submit: "Reddet",
    success: "Başvuru reddedildi, gerekçe kullanıcının hesabına yansıdı.",
  },
};

export const decisionMessages = {
  missing: "Başvuru bulunamadı.",
  reviewed: "Bu başvuru daha önce sonuçlandırılmış.",
  unconfirmed: "Kararı uygulamadan önce teyit kutusunu işaretle.",
  noteRequired: "Açıklama en az 5 karakter olmalıdır.",
  noteTooLong: "Yönetici notu 2.000 karakterden uzun olamaz.",
  unsupported: "Bu başvuru bu işlemle sonuçlandırılamaz.",
  inactive: "Başvuranın hesabı açık olmadığı için rol verilemedi.",
  incomplete: "Kurumsal başvuru bilgileri eksik ya da henüz incelemeye gönderilmemiş.",
  publisherMissing: "Seçilen yayınevi bulunamadı ya da etkin değil.",
  publisherExists: "Bu adla bir yayınevi zaten var. Listeden seçip başvuruyu ona bağlayabilirsin.",
  otherMembership: "Kullanıcı zaten başka bir yayınevinin etkin üyesi.",
  correctionNotice: "Yayınevi başvurunuz için düzeltme gerekiyor",
  decisionNotice: {
    approved: (role: string) => `${role} başvurunuz onaylandı`,
    rejected: (role: string) => `${role} başvurunuz reddedildi`,
  },
  decisionText: {
    approved: "Yeni çalışma alanınız hesabınızda açıldı.",
    rejected: "Ayrıntıları Hesabım sayfasında görebilirsiniz.",
  },
  waitingInvitation: (title: string) =>
    `“${title}” için ikinci editör davetiniz bekliyor. “2. Editör İncelemelerim” sayfasından kabul edebilirsiniz.`,
};

export const applicationsPage = {
  seoTitle: "Başvurular | Yönetim",
  eyebrow: "Başvuru merkezi",
  title: "Başvurular",
  text: "Rol ve yayınevi başvurularının kayıtlarını tek yerden izle.",
  decide: "Rol kararlarını yönet",
  tabs: {
    rol: "Rol başvuruları",
    editor: "Editör başvuruları",
    yayinevi: "Yayınevi başvuruları",
    eser: "Yayınevine gönderilen eserler",
  },
  empty: "Bu sekmede kayıt bulunmuyor.",
};

export const publishersPage = {
  seoTitle: "Yayınevleri | Yönetim",
  eyebrow: "Kurumsal ağ",
  title: "Yayınevleri",
  text: "Yayınevlerini, sahiplerini ve aldıkları eser başvurularını izle.",
  applications: "Başvuruları aç",
  orphans: {
    title: (count: number) => `${count} yayınevi hesabının bağlı olduğu bir yayınevi yok`,
    text: "Bu hesaplar yayınevi rolünde, ama etkin bir ekip üyelikleri bulunmuyor.",
  },
  list: { title: "Yayınevi listesi", noun: "yayınevi", empty: "Yayınevi bulunamadı. Süzgeçleri değiştirip yeniden dene." },
};

export const publisherFilters = {
  arama: { type: "search", label: "Yayınevi ara", placeholder: "Yayınevi adı veya adresi" },
  durum: { type: "choice", label: "Durum", options: { aktif: "Aktif", pasif: "Pasif" } },
} as const satisfies FilterFields;

export const publisherPage = {
  seoTitle: "Yayınevi kaydı | Yönetim",
  eyebrow: "Yayınevi kaydı",
  team: "Ekibi ve yetkileri gör",
  back: "Yayınevlerine dön",
  company: "Kurumsal bilgi",
  members: { title: "Üyeler", empty: "Üye bulunmuyor." },
  submissions: { title: "Son eser başvuruları", empty: "Bu yayınevine henüz eser gönderilmemiş." },
};

export const teamPage = {
  seoTitle: "Yayınevi ekibi | Yönetim",
  eyebrow: "Yalnız görüntüleme",
  title: (publisher: string) => `${publisher} ekibi`,
  text: (publicId: string) => `${publicId} · Ekip rolleri ve kişilere verilen yetkiler`,
  back: "Yayınevi kaydına dön",
  notice: {
    title: "Bu sayfa yalnız gösterir",
    text: "Davet göndermek, üyeyi pasifleştirmek ve yetkileri düzenlemek yayınevinin kendi çalışma alanından yapılır.",
  },
  state: "Yayınevi durumu",
  summary: "Ekip özeti",
  members: { eyebrow: "Ekip kayıtları", title: "Üyeler ve yetkileri", empty: "Bu yayınevinin henüz ekip üyesi yok." },
  invitations: {
    eyebrow: "Davet geçmişi",
    title: "Ekip davetleri",
    empty: "Bu yayınevinden henüz ekip daveti gönderilmemiş.",
  },
  noPermission: "Yetki tanımlı değil",
};
