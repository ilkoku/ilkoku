import type { State } from "./labels";

export const systemPage = {
  seoTitle: "Sistem durumu | Yönetim",
  eyebrow: "Sistem sağlığı",
  title: "Sistem durumu",
  text: "Sitenin çalışması için gereken parçaları ve veritabanının büyüklüğünü tek ekranda gör.",
  metrics: {
    response: { label: "Veritabanı yanıtı", text: "Bu sayfa açılırken ölçüldü" },
    size: { label: "Veritabanı boyutu", text: "Bütün tablolar, yaklaşık" },
    memory: { label: "Kullanılan bellek", text: "Yalnız bu sunucu süreci" },
    uptime: { label: "Çalışma süresi", text: "Son açılıştan beri" },
  },
  states: {
    good: { label: "Hazır", tone: "good" },
    wait: { label: "Kontrol et", tone: "wait" },
    bad: { label: "Sorun var", tone: "bad" },
  } satisfies Record<string, State>,
  checks: {
    title: "Kontroller",
    schema: {
      title: "Veritabanı yapısı",
      good: (count: number) => `${count} yapı adımının tamamı uygulanmış.`,
      bad: "Yarıda kalmış bir yapı adımı var. npm run db:kur komutunun çıktısını incele.",
      wait: "Yapı adımlarının kaydı yok; veritabanı bu komutlarla kurulmamış.",
    },
    mail: {
      title: "E-posta",
      good: "Gerçek gönderim açık, müdahale bekleyen e-posta yok.",
      wait: "Deneme düzeni açık ya da izlenmesi gereken kayıt var.",
      bad: "Gitmeyen ya da yarıda kalan e-postalar müdahale bekliyor.",
    },
    settings: {
      title: "Ayarlar",
      good: "Site adresi ve okuma koruması tanımlı.",
      wait: "Site adresi ya da okuma koruması eksik; ayrıntısı Ayarlar sayfasında.",
    },
    search: {
      title: "Arama motorları",
      good: "Site aramalara açık.",
      wait: "Site aramalara kapalı (NEXT_PUBLIC_NOINDEX). Yayına geçerken aç.",
    },
    checkout: {
      title: "Satın alma",
      good: "Satın alma açık.",
      wait: "Satın alma kapalı; ödeme kuruluşu bağlanana kadar böyle kalmalı.",
    },
  },
  jobs: {
    title: "Zamanlanmış işler",
    text: "Sunucudaki zamanlayıcı çağırır. Hiç çalışmamış görünen iş için zamanlayıcının kurulu olup olmadığına bak.",
    columns: { job: "İş", when: "Ne zaman", last: "Son çalışma" },
    never: "Henüz çalışmadı",
    names: {
      emails: { title: "E-posta kontrolü", when: "Saatte bir" },
      bookIndex: { title: "Kitap listelerini okuma", when: "Saatte iki kez" },
      writerSummary: { title: "Yazarlara günlük özet", when: "Her gün 08:05" },
      weeklySummary: { title: "Okurlara haftalık keşif özeti", when: "Pazartesi 08:20" },
      dayClose: { title: "Gün sonu dosyası", when: "Her gün; arşiv klasörü tanımlıysa" },
      contentSchedule: { title: "Zamanı gelen metinleri yayınlama", when: "Site gezilirken en çok dakikada bir" },
    },
  },
  open: "Aç",
  runtime: {
    title: "Sunucu",
    environment: "Çalışma ortamı",
    production: "Yayın",
    development: "Geliştirme",
    next: "Next.js",
    node: "Node.js",
    database: "Veritabanı",
  },
  tables: {
    title: "En büyük tablolar",
    noun: "tablo",
    empty: "Tablo bilgisi okunamadı.",
    name: "Tablo",
    rows: "Yaklaşık kayıt",
    size: "Boyut",
  },
};
