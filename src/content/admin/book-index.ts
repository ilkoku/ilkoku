import type { SourceProblem } from "@/server/book-index/readers/page";

export const bookIndexPage = {
  seoTitle: "Kitap Endeksi | Yönetim",
  eyebrow: "Yayın",
  title: "Kitap Endeksi",
  text: "Çok satanlar ve yeni çıkanlar sayfalarını besleyen satış kanalları, son okumaları ve eşleşmeyen kitaplar.",
  metrics: {
    healthy: "Güncel liste",
    healthyNote: "son okuması başarılı",
    failing: "Okunamayan liste",
    never: "Hiç okunmamış liste",
    books: "Kitap",
    booksNote: "kanallar arasında birleştirilmiş",
    waiting: "Eşleşmeyen kayıt",
  },
  schedule: {
    title: "Listeler ne zaman okunur?",
    text: "Zamanlayıcı saatte iki kez çalışır ve yalnız vakti gelen listeleri okur. Okunamayan liste yarım saat sonra yeniden denenir; o sürede sayfada son başarılı liste kalır.",
  },
  collectDue: {
    submit: "Vakti gelenleri şimdi oku",
    busy: "Listeler şu anda başka bir işlemle okunuyor. Birkaç dakika sonra yeniden dene.",
    nothing: "Vakti gelen liste yok.",
    done: (read: number, failed: number, postponed: number) =>
      [
        `${read} liste okundu.`,
        failed > 0 && `${failed} liste okunamadı, nedeni aşağıda yazıyor.`,
        postponed > 0 && `${postponed} liste bir sonraki okumaya kaldı.`,
      ]
        .filter(Boolean)
        .join(" "),
  },
  lists: {
    title: "Listeler",
    noun: "liste",
    empty: "Tanımlı liste yok.",
    columns: { list: "Liste", page: "Göründüğü sayfa", state: "Son okuma", next: "Sıradaki okuma", action: "İşlem" },
    pages: { turkey: "Türkiye", world: "Dünya", newReleases: "Yeni çıkanlar" },
    noPage: "Yalnız biriktirilir",
    composite: "analizlere katılır",
    openSource: "Kaynağı aç",
    unread: "Henüz okunmadı",
    soon: "İlk fırsatta",
    lastGood: (time: string) => `Son başarılı: ${time}`,
    bookCount: (count: number) => `${count} kitap`,
  },
  states: { success: "Yeni liste", no_change: "Değişmedi", failed: "Okunamadı", running: "Okunuyor", partial: "Yarım" },
  collectOne: {
    submit: "Şimdi oku",
    unknown: "Bu liste artık izlenmiyor.",
    done: (count: number, changed: boolean) => `${count} kitap okundu${changed ? "" : ", liste değişmemiş"}.`,
  },
  problems: {
    ulasilamadi: "Siteye ulaşılamadı.",
    engellendi: "Site otomatik okumaya izin vermedi.",
    sayfa_degismis: "Sayfanın yapısı değişmiş, okuyucusu güncellenmeli.",
    eksik_liste: "Liste eksik geldi.",
    sira_bozuk: "Sıra numaraları tutmuyor.",
    yinelenen_kitap: "Aynı kitap listede iki kez geçiyor.",
  } satisfies Record<SourceProblem, string>,
  unknownProblem: "Beklenmeyen bir hata oluştu.",
  waiting: {
    title: "Eşleşmeyen kitaplar",
    text: "ISBN'si ve yazarı bilinmeyen ya da birden fazla kitaba benzeyen kayıtlar başka kanallardakilerle birleştirilmez. Kendi listelerinde görünmeye devam ederler.",
    empty: "Eşleşmeyen kayıt yok.",
    columns: { book: "Kitap", source: "Satış kanalı", seen: "Son görülme" },
    noAuthor: "Yazarı bilinmiyor",
    submit: "Yeniden eşleştir",
    done: (matched: number, waiting: number) => `${matched} kayıt eşleşti, ${waiting} kayıt bekliyor.`,
  },
};
