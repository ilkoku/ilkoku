import { commentStatus, labelsOf, workStatusOptions } from "@/content/admin/labels";
import type { FilterFields } from "@/lib/admin/filters";
import { ratings } from "@/lib/catalog/query";
import type { ContentRating } from "@/lib/catalog/types";

export const worksPage = {
  seoTitle: "Eserler | Yönetim",
  eyebrow: "İçerik yönetimi",
  title: "Eserler",
  text: "Eserlerin yayın durumunu, satış modelini, görünürlüğünü, hitap yaşını ve editör incelemesini izle.",
  list: { title: "Eser listesi", noun: "eser", empty: "Eser bulunamadı. Süzgeçleri değiştirip yeniden dene." },
  ofAuthor: (name: string) => `Yalnız ${name} adlı yazarın eserleri gösteriliyor.`,
};

const ratingOptions = Object.fromEntries(Object.entries(ratings).map(([rating, { short }]) => [rating, short])) as Record<
  ContentRating,
  string
>;

export const workFilters = {
  arama: { type: "search", label: "Eser veya yazar ara", placeholder: "Eser adı, eser kodu, yazar veya e-posta" },
  durum: { type: "choice", label: "Eser durumu", all: "Tüm durumlar", options: workStatusOptions },
  hitap: { type: "choice", label: "Hitap yaşı", all: "Tüm hitap yaşları", options: ratingOptions },
  model: {
    type: "choice",
    label: "Satış modeli",
    all: "Tüm modeller",
    options: { ucretli: "Ücretli", ucretsiz: "Ücretsiz", secilmedi: "Ayarlanmadı" },
  },
} as const satisfies FilterFields;

export const workPage = {
  seoTitle: "Eser kaydı | Yönetim",
  eyebrow: "Eser kaydı",
  back: "Eserlere dön",
  passport: "Eser Pasaportunu Aç",
  open: "Eserin sayfasını aç",
  archive: "Arşive kaldır",
  passportBack: "Eser kaydına dön",
  about: "Eser bilgileri",
  activity: "Etkileşim özeti",
  review: {
    title: "Editör incelemesi",
    active: (stage: string) =>
      `${stage} sürüyor. Editör yanıt vermiyorsa görevi havuza geri alabilirsin; taslak raporu silinir ve editöre bildirim gider.`,
    release: "Görevi havuza geri al",
    released: "Görev havuza döndü, editöre bildirildi.",
    waiting: (stage: string) =>
      `${stage} için editör bekleniyor. Havuzda beklemek yerine bir editöre doğrudan atayabilirsin.`,
    editor: "Editör",
    choose: "Editör seç",
    assign: "Editöre ata",
    assigned: "Görev editöre atandı, editöre ve yazara bildirildi.",
    noEditor: "Atanabilecek etkin editör yok.",
  },
  sale: {
    title: "Satış ve okur erişimi",
    text: "Yazar satıcı, okur alıcı, İlkOku aracı ve komisyoncudur. Satış koşullarını yalnız yazar değiştirebilir.",
    noDocument: "Yazar henüz seçmedi",
  },
  chapters: { title: "Bölümler", empty: "Bu esere henüz bölüm eklenmemiş." },
  messages: {
    changed: "İncelemenin durumu bu arada değişti. Sayfayı yenileyip yeniden dene.",
    editorUnavailable: "Seçilen editör bu incelemeyi alamaz.",
  },
};

export const chapterAccess = { preview: "Ön izleme", locked: "Kilitli" };

export const commentsPage = {
  seoTitle: "Yorumlar | Yönetim",
  eyebrow: "Topluluk denetimi",
  title: "Yorumlar",
  text: "Bütün yorumları, ait oldukları eseri, yazan üyeyi ve görünürlük durumunu tek listede incele.",
  list: { title: "Yorum listesi", noun: "yorum", empty: "Seçilen süzgeçlerle eşleşen yorum bulunmuyor." },
  open: "Yorumun tamamı",
  reports: (count: number) => `${count} bildirim`,
  moderation: {
    missing: "Yorum bulunamadı.",
    /** Bildirilen yorumda sorun görülmediğinde. */
    keep: "Sorun yok, kalsın",
    hidden: { submit: "Gizle", saved: "Yorum gizlendi. Okurlar artık görmüyor; buradan ya da Arşiv'den geri açabilirsin." },
    visible: { submit: "Yeniden göster", saved: "Yorum yeniden görünür oldu." },
  },
};

export const commentFilters = {
  arama: { type: "search", label: "Yorum ara", placeholder: "Yorum kodu, metin, eser veya üye" },
  durum: { type: "choice", label: "Yorum durumu", all: "Tüm durumlar", options: labelsOf(commentStatus) },
} as const satisfies FilterFields;
