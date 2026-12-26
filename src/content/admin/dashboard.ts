import type { SeriesName } from "@/server/admin/dashboard";

import { contentHome, contentPaths } from "../cms/navigation";
import { salesPaths } from "./commerce";
import { contractPaths } from "./contracts";
import { financePaths } from "./finance";
import { adminPaths } from "./navigation";

export const dashboardPage = {
  seoTitle: "Genel bakış | Yönetim",
  title: "Bugün ne bekliyor?",
  text: "Önce karar bekleyen işler, sonra sitenin bugünü.",
  queue: { title: "Seni bekleyenler", empty: "Bekleyen iş yok. Yeni bir şey gelince burada görünür." },
  today: { title: "Bugün sitede" },
  trend: {
    title: "Son yedi gün",
    total: (count: number) => `7 günde ${count.toLocaleString("tr-TR")}`,
    label: (name: string) => `${name}, gün gün`,
  },
  month: { title: "Son 30 gün" },
  roles: { title: "Üyeler" },
  publishers: "Aktif yayınevi",
  activity: { title: "Son hareketler", all: "Hepsini gör", system: "Sistem", empty: "Henüz bir hareket yok." },
};

/** Bekleyen işler; menüdeki sayılar da bu listeden gelir. */
export const queueItems = {
  requests: { label: "Rol başvurusu", text: "Editör ve yayınevi adayları karar bekliyor.", href: adminPaths.roles },
  comments: {
    label: "Bildirilen yorum",
    text: "Okurlar bu yorumları bildirdi.",
    href: `${adminPaths.comments}?durum=reported`,
  },
  registration: {
    label: "Yeni üyelik kapalı",
    text: "Üyelik taahhüdü yürürlükte değil; kimse kayıt olamıyor.",
    href: contractPaths.templates,
  },
  authorTerms: {
    label: "Yazar sözleşmesi yürürlükte değil",
    text: "Yürürlüğe alınana kadar yazarlar eserini satışa hazırlayamaz.",
    href: contractPaths.templates,
  },
  templates: {
    label: "Onay bekleyen metin",
    text: "İncelemedeki şablonu onayla, onaylananı yürürlüğe al.",
    href: `${contractPaths.templates}?durum=review`,
  },
  sellers: {
    label: "Satıcı onayı bekleyen eser",
    text: "Yazar satışı onayladı; kimlik ve satış yetkisi onaylanınca satılabilir.", href: salesPaths.sellers,
  },
  contracts: {
    label: "Hazırlanacak yayın sözleşmesi",
    text: "Yazar ile yayınevi anlaştı; sözleşme koşullarını bekliyorlar.",
    href: contractPaths.publishing,
  },
  refunds: { label: "İade talebi", text: "Okur parasını geri istiyor.", href: `${salesPaths.refunds}?durum=requested` },
  payouts: { label: "Yazar ödemesi", text: "Yazara gönderilecek para var.", href: `${financePaths.payouts}?durum=pending` },
  messages: { label: "Yeni mesaj", text: "İletişim formundan yazdılar.", href: contentPaths.messages },
  drafts: { label: "Yayınlanmamış taslak", text: "Hazırlanmış ama siteye çıkmamış metinler.", href: contentHome },
  emails: { label: "Gitmeyen e-posta", text: "Alıcısına ulaşmadı.", href: adminPaths.emailOperations },
  bookLists: {
    label: "Okunamayan kitap listesi",
    text: "Kitap Endeksi eski listeyi gösteriyor.",
    href: adminPaths.bookIndex,
  },
} as const;

export type QueueKey = keyof typeof queueItems;

export const todayMetrics = [
  { key: "users", label: "Yeni üye", href: adminPaths.users },
  { key: "works", label: "Yeni eser", href: adminPaths.works },
  { key: "published", label: "Yayımlanan eser", href: `${adminPaths.works}?durum=published` },
  { key: "comments", label: "Yorum", href: adminPaths.comments },
  { key: "readers", label: "Aktif okuyucu", href: adminPaths.readers },
  { key: "readWorks", label: "Okunan eser", href: adminPaths.works },
  { key: "startedReviews", label: "Başlanan inceleme", href: adminPaths.editors },
  { key: "reviews", label: "Tamamlanan inceleme", href: adminPaths.editors },
  { key: "submissions", label: "Yayınevi başvurusu", href: adminPaths.publishers },
  { key: "archived", label: "Arşivlenen eser", href: adminPaths.archive },
] as const;

export const monthMetrics = [
  { key: "users", label: "Yeni üye" },
  { key: "works", label: "Yeni eser" },
  { key: "published", label: "Yayımlanan eser" },
  { key: "comments", label: "Yorum" },
  { key: "reviews", label: "Editör incelemesi" },
  { key: "submissions", label: "Yayınevi başvurusu" },
] as const;

export const trendSeries: { key: SeriesName; label: string }[] = [
  { key: "users", label: "Yeni üye" },
  { key: "works", label: "Yeni eser" },
  { key: "comments", label: "Yorum" },
  { key: "reviews", label: "Tamamlanan inceleme" },
  { key: "readers", label: "Aktif okuyucu" },
];
