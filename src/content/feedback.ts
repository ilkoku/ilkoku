/** Editör raporundaki alan adları; veritabanında bu anahtarlarla durur. */
export const feedbackCategories: Record<string, string> = {
  genel: "Genel",
  kurgu: "Kurgu",
  karakter: "Karakter",
  anlatım: "Anlatım",
  dil: "Dil ve anlatım",
  tempo: "Tempo",
  ozgunluk: "Özgünlük",
  yapı: "Yapı",
  yayın_hazırlığı: "Yayın hazırlığı",
};

export const feedbackPage = {
  seoTitle: "Geri Bildirimler | İlkOku",
  eyebrow: "Yazar Çalışma Alanı",
  title: "Geri Bildirimler",
  text: "Eserlerin için gerçek editörlerden gelen değerlendirmeleri takip et.",
  stats: { unread: "Okunmamış", total: "Toplam geri bildirim", important: "Önemli", archived: "Arşivlenmiş" },
  tabs: { all: "Tümü", unread: "Okunmamış", archived: "Arşiv" },
  filters: {
    label: "Geri bildirim filtreleri",
    work: "Eser",
    allWorks: "Tüm eserler",
    category: "Kategori",
    allCategories: "Tüm kategoriler",
    order: "Tarih sıralaması",
    newest: "En yeni",
    oldest: "En eski",
    important: "Yalnızca önemli olanları göster",
  },
  status: { unread: "Okunmamış", read: "Okundu", archived: "Arşivlendi" },
  priority: { important: "Önemli", normal: "Normal" },
  actions: {
    detail: "Detayı Gör",
    openWork: "Eseri Aç",
    openChapter: "Bölüme Git",
    markRead: "Okundu Olarak İşaretle",
    archive: "Arşivle",
    unarchive: "Arşivden Çıkar",
    close: "Kapat",
  },
  note: { label: "Editör Notu", wholeWork: "Eser geneli", heading: "Genel Değerlendirme" },
  facts: {
    editor: "Editör",
    work: "Eser",
    chapter: "Bölüm",
    category: "Kategori",
    area: "Değerlendirme alanı",
    priority: "Öncelik",
    date: "Tarih",
  },
  empty: {
    title: "Geri Bildirim Bulunamadı",
    none: "Henüz bir editör geri bildirimi almadın. Yayımladığın eseri Eserlerim sayfasından editör incelemesine gönderebilirsin.",
    link: "Eserlerim'e Git",
    filtered: "Seçtiğin filtrelerle eşleşen bir geri bildirim bulunmuyor.",
  },
};

/** Raporu henüz açılmamış incelemeler; e-postadaki bağlantı da bu satırlara getirir. */
export const runningReviews = {
  title: "Süren editör incelemeleri",
  states: {
    requested: "Editör havuzunda sırasını bekliyor. Bir editör alınca sana haber veririz.",
    in_progress: "Birinci editör eserini inceliyor.",
    awaiting_second_editor:
      "Birinci editörün raporu hazır, ikinci editör bekleniyor. Raporlar inceleme bütünüyle bitince burada birlikte açılır.",
    second_in_progress:
      "Birinci rapor hazır, ikinci editör eserini inceliyor. Bitirince iki rapor burada birlikte açılır.",
  },
};

/** Profesyonel inceleme dosyası: eserin bir ya da iki bağımsız editör raporu. */
export const professionalReview = {
  sender: "İlkOku Profesyonel İnceleme",
  place: "Profesyonel inceleme sonucu",
  stages: { first: "1. Editör Raporu", second: "2. Editör Raporu" },
  single: {
    sender: "Profesyonel editör değerlendirmesi",
    badge: "1. Editör Raporu",
    title: "Profesyonel Editör İnceleme Raporu",
    summary: "1. editör raporu tamamlandı",
    open: "Raporu Görüntüle",
    heading: "Profesyonel editör raporu",
    text: "Eserin bir platform editörü tarafından değerlendirilmiştir.",
  },
  double: {
    sender: "Bağımsız iki editör değerlendirmesi",
    badge: "İki Aşamalı Rapor",
    title: "İki Bağımsız Editör Raporu",
    summary: "1. ve 2. editör raporu tamamlandı",
    open: "İki Raporu Görüntüle",
    heading: "İki bağımsız editör raporu",
    text: "Eserin birbirinden bağımsız iki platform editörü tarafından değerlendirilmiştir.",
  },
};
