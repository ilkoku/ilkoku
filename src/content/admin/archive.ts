import { removalWord, type ArchivedKind, type RemovableKind } from "@/lib/admin/records";

export const archivePage = {
  seoTitle: "Arşiv | Yönetim",
  eyebrow: "Korunan sistem kayıtları",
  title: "Arşiv",
  text: "Askıya alınan ya da kapatılan hesapları, arşivlenen eserleri ve yayınevlerini, gizlenen yorumları tek yerden yönet.",
  deletion: "Silme merkezi",
  users: {
    metric: "Hesap",
    eyebrow: "Hesap arşivi",
    title: "Askıda ve kapalı kullanıcılar",
    empty: "Askıda veya kapalı hesap bulunmuyor.",
    restore: "Hesabı yeniden aç",
  },
  works: {
    metric: "Eser",
    eyebrow: "Eser arşivi",
    title: "Arşivlenen eserler",
    empty: "Arşivlenmiş eser bulunmuyor.",
    restore: "Eseri geri al",
    note: "Geri alınan eser taslak olur; okura açılması için yazarının yeniden yayınlaması gerekir.",
  },
  publishers: {
    metric: "Yayınevi",
    eyebrow: "Kurumsal arşiv",
    title: "Yayınevleri",
    empty: "Arşivlenmiş yayınevi bulunmuyor.",
    restore: "Yayınevini yeniden aç",
  },
  comments: {
    metric: "Yorum",
    eyebrow: "Yorum arşivi",
    title: "Gizlenen yorumlar",
    empty: "Gizlenmiş yorum bulunmuyor.",
    restore: "Yorumu yeniden aç",
  },
};

export const restoreMessages: Record<ArchivedKind, string> = {
  user: "Hesap yeniden açıldı.",
  work: "Eser taslak olarak geri alındı.",
  publisher: "Yayınevi yeniden açıldı.",
  comment: "Yorum yeniden görünür oldu.",
};

type Removal = {
  tab: string;
  eyebrow: string;
  title: string;
  text: string;
  empty: string;
  submit: string;
  success: string;
  /** Silmeye engel olan durum; yayınevini silmeye engel yoktur. */
  blocked: string;
};

export const removals: Record<RemovableKind, Removal> = {
  yazar: {
    tab: "Yazar",
    eyebrow: "Hesaplar",
    title: "Yazar silme",
    text: "Yazarın hesabı kapanır ve açık oturumları biter. Satın alınmış ya da okurun erişimine açık eseri olan yazar silinemez.",
    empty: "Yazar bulunamadı.",
    submit: "Yazarı sil",
    success: "Yazar hesabı kaldırıldı. Hesap ve geçmişi Arşiv'de duruyor.",
    blocked: "Satın alınmış ya da okurun erişimine açık eseri var.",
  },
  eser: {
    tab: "Eser",
    eyebrow: "İçerik",
    title: "Eser silme",
    text: "Eser arşive taşınır, okur sayfalarından kalkar; bekleyen editör ve yayınevi işleri kapanır. Satın alınmış eser silinemez.",
    empty: "Eser bulunamadı.",
    submit: "Eseri sil",
    success: "Eser arşive alındı ve okur sayfalarından kaldırıldı.",
    blocked: "Okurların satın alma ya da erişim kaydı var.",
  },
  yayinevi: {
    tab: "Yayınevi",
    eyebrow: "Kurumsal hesaplar",
    title: "Yayınevi silme",
    text: "Yayınevi arşivlenir ve ekibinin çalışma alanı kapanır. Üyelik ve başvuru geçmişi silinmez.",
    empty: "Yayınevi bulunamadı.",
    submit: "Yayınevini sil",
    success: "Yayınevi arşive alındı ve çalışma alanı kapandı.",
    blocked: "",
  },
  editor: {
    tab: "Editör",
    eyebrow: "Hesaplar",
    title: "Editör silme",
    text: "Editörün hesabı kapanır ve açık oturumları biter; tamamladığı incelemeler kalır. Süren incelemesi olan editör silinemez.",
    empty: "Editör bulunamadı.",
    submit: "Editörü sil",
    success: "Editör hesabı kaldırıldı. Tamamlanan incelemeleri duruyor.",
    blocked: "Süren incelemesi var. Önce tamamlanmalı ya da havuza döndürülmeli.",
  },
};

export const deletionPage = {
  seoTitle: "Silme merkezi | Yönetim",
  eyebrow: "Kontrollü kaldırma alanı",
  title: "Silme merkezi",
  text: "Yazar, eser, yayınevi ve editör kayıtlarını, bağlı verileri bozmadan platformdan kaldır.",
  archive: "Arşiv",
  safety: {
    title: "Kayıtlar kalıcı olarak silinmez.",
    text: "Yazar ve editör hesapları kapatılır, eserler ve yayınevleri arşivlenir. Sözleşmeler, işlem kayıtları, inceleme geçmişi ve finans kayıtları korunur. Geri almak için Arşiv kullanılır.",
  },
  search: { label: "Kayıt ara", placeholder: "Ad, e-posta, eser, yayınevi veya İlkOku kodu" },
  limit: (count: number) => `Her bölümde en çok ${count} kayıt gösterilir; aradığın yoksa adını yaz.`,
  confirm: `Onay için ${removalWord} yaz`,
  protected: "Silme korumalı",
  messages: {
    confirmation: `Silmek için onay alanına ${removalWord} yazılmalı.`,
    missing: "Kayıt bulunamadı ya da daha önce kaldırılmış.",
  },
};
