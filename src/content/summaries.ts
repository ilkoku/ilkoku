import type { NotificationType } from "@/generated/prisma/client";

const optOut = { label: "Bildirim tercihlerini düzenle", path: "/hesabim#bildirim-tercihleri" };

/** Yazara günde bir giden performans özeti. */
export const writerSummary = {
  subject: (day: string) => `${day} İlkOku yazar performansınız`,
  title: (day: string) => `${day} performans özeti`,
  text: "Eserlerinizin günlük İlkOku hareketleri aşağıdadır.",
  figures: {
    reads: "Toplam okuma",
    readers: "Tekil okur",
    completions: "Okumayı tamamlayan",
    favorites: "Yeni favori",
    comments: "Yeni yorum",
    editorFavorites: "Editör favorisi",
    publisherLikes: "Yayınevi beğenisi",
    publisherFavorites: "Yayınevi favorisi",
    publisherFollows: "Yayınevi takibi",
    publisherShares: "Yayınevi ekip paylaşımı",
  },
  top: { title: "Günün öne çıkanları", work: "En çok okunan eser", chapter: "En çok okunan bölüm" },
  reads: (count: string) => `${count} okuma`,
  action: { label: "Yazar çalışma alanını aç", path: "/yazar" },
  optOut: { ...optOut, text: "Bu özet yalnızca anlamlı hareket bulunan günlerde gönderilir." },
};

export type WriterFigure = keyof typeof writerSummary.figures;

const activities = {
  social: "Sosyal hareket",
  followed: "Takip edilen içerik",
  editor: "Editör süreci",
  publisher: "Yayınevi ve ekip",
  system: "Diğer sistem hareketleri",
};

/** Üyeye haftada bir giden bildirim özeti. */
export const weeklySummary = {
  subject: (period: string) => `${period} İlkOku haftalık özetiniz`,
  title: (period: string) => `${period} haftalık İlkOku özeti`,
  text: "Takip, keşif ve çalışma alanınızdaki haftalık hareketler aşağıdadır.",
  total: "Toplam hareket",
  unread: "Okunmamış bildirim",
  activities,
  highlights: "Haftanın öne çıkanları",
  action: "Bildirimleri görüntüle",
  optOut: { ...optOut, text: "Bu özet yalnızca hafta içinde hareket bulunduğunda gönderilir." },
};

export type Activity = keyof typeof activities;

export const activityOf: Record<NotificationType, Activity> = {
  system: "system",
  reader_comment_reply: "social",
  publisher_followed_author_published: "followed",
  reader_favorite_work_completed: "followed",
  editor_review: "editor",
  editor_recommendation: "editor",
  reader_work_editor_review_started: "editor",
  reader_work_editor_review_completed: "editor",
  publisher_discovery_shared: "publisher",
};
