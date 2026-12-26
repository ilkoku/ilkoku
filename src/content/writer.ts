import type { NavigationItem } from "@/lib/member-navigation";
import type { ItemKind, SectionKind } from "@/lib/writer/sections";

export const writerAccount = "Yazar hesabı";

/** Yazar alanının sol menüsü; üst çubuktaki yer adı da buradan gelir. */
export const writerNavigation: readonly NavigationItem[] = [
  { label: "Ana Sayfa", href: "/yazar", place: "Yazar Paneli" },
  { group: "Yazı", label: "Yazmaya Devam Et", href: "/yazmaya-devam" },
  { label: "Eserlerim", href: "/eserlerim" },
  { group: "Okurlar ve editörler", label: "Yorumlarım", href: "/yorumlarim" },
  { label: "Geri Bildirimler", href: "/geri-bildirimler" },
  { group: "Yayınevleri ve sözleşmeler", label: "Yayınevleri", href: "/yayinevleri" },
  { label: "Sözleşme Yönetimi", href: "/sozlesmelerim" },
  {
    group: "Satış ve kazanç",
    label: "Satış & Erişim",
    href: "/satis-erisim",
    pages: {
      "/satis-erisim/kuponlar": "Kuponlar",
      "/satis-erisim/kazanc-hesaplama": "Kazanç Hesaplama",
      "/satis-erisim/odeme-vergi-bilgileri": "Fatura Bilgileri",
    },
  },
  { label: "Gelirler", href: "/gelirler" },
  { label: "Ödemelerim", href: "/satis-erisim/odemelerim" },
  { group: "Hesap", label: "Bildirimler", href: "/bildirimler" },
  { label: "Sayfa Renkleri", href: "/sayfa-renkleri" },
  { label: "Profilim", href: "/hesabim" },
];

export const dailyGoal = 1000;

export const workStatus = {
  draft: "Taslak",
  in_review: "İncelemede",
  published: "Yayımlandı",
  archived: "Arşivlendi",
};

export const writerHome = {
  seoTitle: "Yazar Paneli | İlkOku",
  eyebrow: "Yazar Paneli",
  goal: "Bugünkü Yazma Hedefi",
  latest: "Son çalışılan eser",
  resume: "Kaldığın cümleden devam et",
  start: "Yeni Eser",
  noChapter: "İlk bölüm bekleniyor",
  noWork: { title: "Henüz bir eserin yok.", text: "İlk eserini oluşturduğunda burada görünecek." },
  metrics: { words: "Toplam Yazılan Kelime", chapters: "Toplam Bölüm", published: "Yayımlanan Eser" },
  feedback: { eyebrow: "Editörlerinden", title: "Son Geri Bildirimler", empty: "Henüz editör geri bildirimi yok." },
  library: { eyebrow: "Kütüphanen", title: "Eserlerim" },
  motivation: "Bugünün Motivasyonu",
  streak: "Yazma Serisi",
};

/** Günün saatine göre selam; saat İstanbul saatidir. */
export function greetingAt(hour: number) {
  if (hour >= 5 && hour < 11) return "Günaydın";
  if (hour >= 11 && hour < 17) return "İyi günler";
  if (hour >= 17 && hour < 22) return "İyi akşamlar";
  return "İyi geceler";
}

export function streakMessage(days: number) {
  if (days === 0) return "Yazı masasını açtığın her gün buraya eklenir.";
  if (days === 1) return "İlk günün. Başlangıç yapıldı.";
  if (days <= 3) return "Ritmini kuruyorsun.";
  if (days <= 7) return "Düzenin oluşuyor.";
  if (days <= 14) return "Ritmini koruyorsun.";
  if (days <= 29) return "İstikrarın güçleniyor.";
  return "İlkOku ritmin yerleşti.";
}

/** Yazdığı gün sayısına göre sırayla gösterilir; yönetim panelinden yenisi yayınlanırsa o geçerlidir. */
export const motivations = [
  "Küçük bir bölüm de ilerlemedir.",
  "Bugün yazdığın tek paragraf, yarının sayfasını açar.",
  "Metin, geri döndükçe güçlenir.",
  "İlk taslağın görevi kusursuz olmak değil, var olmaktır.",
  "Bir cümle daha, hikâyeyi senden biraz daha ileri taşır.",
  "Ritim hızdan değil, geri dönmekten doğar.",
  "Bugün metne dokunman bile yolculuğun bir parçası.",
  "Yazının yönü bazen ancak yazarken görünür.",
  "Bitirmek için önce devam etmek gerekir.",
  "Her bölüm, eserin dünyasını biraz daha görünür kılar.",
  "Kendine değil, bugünkü cümleye odaklan.",
  "İyi metinler çoğu zaman yeniden dönülen metinlerdir.",
  "Bir sahneyi çözmek, bütün kitabı çözmek zorunda değildir.",
  "Bugünün işi yalnızca bir sonraki adımı atmaktır.",
  "Yarım kalan cümle, geri dönmek için bir kapıdır.",
  "Yazma disiplini, ilhamı beklemekten daha güvenilirdir.",
  "Metnin sesi, tekrar geldikçe belirginleşir.",
  "Bir sayfa az görünür; birikince eser olur.",
  "Bugün yazdığın şey, yarın değiştirebileceğin bir şeydir.",
  "İlerleme bazen yeni yazmak, bazen doğru yeri yeniden görmektir.",
  "Hikâyenin senden istediği tek şey, ona tekrar dönmen.",
  "Kusursuz cümleyi değil, yaşayan cümleyi ara.",
  "Her dönüş, metinle arandaki mesafeyi biraz azaltır.",
  "Bir karakteri anlamanın yolu bazen onu bir sayfa daha yürütmektir.",
  "Bugün küçük görünse de devamlılık metnin hafızasıdır.",
  "Bir bölüm daha değil; bir adım daha.",
  "Yazdıkça kararların netleşir, hikâye yerini bulur.",
  "Metnin ritmi sen döndükçe oluşur.",
  "Başladığın yere bak; artık aynı yerde değilsin.",
  "Otuz aktif gün: artık yalnız başlamadın, bir ritim kurdun.",
];

export const worksDesk = {
  seoTitle: "Eserlerim | İlkOku",
  eyebrow: "Yazar Çalışma Alanı",
  title: "Eserlerim",
  text: "Hikâyelerini düzenle, yazmaya kaldığın yerden devam et ve arşivini yönet.",
  stats: {
    total: "Toplam eser",
    active: "Aktif eser",
    archived: "Arşivdeki eser",
    chapters: "Toplam bölüm",
    words: "Toplam kelime",
  },
  /** Yayımlanmış ama pasife alınmış eserin durumu. */
  hidden: "Pasif · okurlara kapalı",
  tabs: { active: "Aktif Eserler", archived: "Arşiv" },
  sorts: {
    updated: "Son düzenlenen",
    oldest: "En eski",
    title: "Başlığa göre",
    chapters: "Bölüm sayısına göre",
  },
  empty: { active: "Aramana uyan aktif eser bulunamadı.", archived: "Arşivinde eser bulunmuyor." },
  cover: {
    hint: "2:3 oran · en az 800×1200 px · önerilen 1200×1800 px · JPG/PNG/WebP · en fazla 3 MB",
    saved: "Kapak yüklendi.",
    removed: "Kapak kaldırıldı.",
  },
  archive: {
    button: "Arşivle",
    confirm: (title: string, isPublished: boolean) =>
      isPublished
        ? `“${title}” okurlara kapanır, bekleyen editör ve yayınevi süreçleri sona erer. Arşivlensin mi?`
        : `“${title}” Arşiv sekmesine taşınır; metnin olduğu gibi durur, istediğinde geri alırsın. Arşivlensin mi?`,
    done: (title: string) => `“${title}” arşivlendi. Arşiv sekmesinde duruyor.`,
    restore: "Arşivden Çıkar",
    restored: (title: string) => `“${title}” arşivden çıktı ve taslak oldu. Okura açmak için yeniden yayınla.`,
  },
  remove: {
    button: "Eseri Sil",
    confirm: (title: string) =>
      `“${title}” bütün bölümleri, sayfaları ve kapağıyla kalıcı olarak silinir. Bu işlem geri alınamaz. Silinsin mi?`,
    done: (title: string) => `“${title}” silindi.`,
    note: "Hiç yayımlamadığın taslağı silebilirsin. Yayımlanmış ya da editöre, yayınevine gitmiş eserin kaydı silinmez, arşivde durur.",
    unavailable: "Bu eser silinemez: yayımlanmış ya da başka bir sürece girmiş. Dilersen arşivleyebilirsin.",
  },
  review: {
    title: "Profesyonel Editör İncelemesi",
    submit: "Editör İncelemesine Gönder",
    submitted: "Eserin editör havuzuna gönderildi.",
    withdraw: "Talebi Geri Çek",
    withdrawQuestion: (title: string) =>
      `“${title}” editör havuzundan çıkar ve sıradaki yerini kaybeder. Sonra yeniden gönderebilirsin. Talep geri çekilsin mi?`,
    withdrawn: "Talebin geri çekildi.",
    report: "Editör Raporunu Görüntüle",
    notPublished: {
      text: "Profesyonel editör incelemesi için önce eseri yayımla. Yayımlandıktan sonra gönder düğmesi burada açılır.",
      status: "Önce eseri yayımla",
    },
    states: {
      not_requested: { text: "Yayımlanmış eserini bütün olarak editör incelemesine gönder.", status: "" },
      requested: { text: "Eser editör havuzunda değerlendirme bekliyor.", status: "İnceleme bekliyor" },
      in_progress: { text: "Birinci editör eserini inceliyor.", status: "Birinci editörde" },
      awaiting_second_editor: {
        text: "Birinci editör raporu tamamlandı; ikinci editör bekleniyor.",
        status: "İkinci editör bekleniyor",
      },
      second_in_progress: { text: "İkinci editör eserini inceliyor.", status: "İkinci editörde" },
      completed: { text: "Eser değerlendirmesi tamamlandı.", status: "" },
    },
  },
};

export const continuePage = {
  seoTitle: "Yazmaya Devam Et | İlkOku",
  eyebrow: "Yazma alanı",
  title: "Yazmaya Devam Et",
  text: "Aktif eserlerini, son düzenlenen bölümü ve çalışma durumunu görüntüle.",
  empty: { title: "Devam edilecek eser bulunmuyor", text: "Yeni bir eser oluşturarak yazmaya başlayabilirsin." },
  noChapter: "Henüz bölüm yok",
};

export const newWorkPage = {
  seoTitle: "Yeni Eser | İlkOku",
  eyebrow: "Yeni bir başlangıç",
  title: "Yeni Eser",
  titlePlaceholder: "Eserinin adı",
  genrePlaceholder: "Bir tür seç",
  summary: "Özet (opsiyonel)",
  summaryPlaceholder: "Hikâyeni birkaç cümleyle anlat",
};

export const classification = {
  title: "İçerik ve yaş sınıfı",
  text: "Eserin tamamındaki en yoğun içeriği esas al. Bu bilgi okura yayın öncesinde gösterilir.",
  rating: "Yaş sınıfı",
  choose: "Sınıf seç",
  warnings: "İçerik uyarıları",
  adultNote: "18 yaş ve üzeri — açık listelerde yer almaz",
  minorNote: "18 yaşını doldurmadığın için 18+ eseri yazabilirsin ama yayımlayamazsın.",
  confirm: "Sınıfı eserin en yoğun bölümüne göre seçtiğimi ve eser değişirse güncelleyeceğimi onaylıyorum.",
  policy: "Politikayı oku",
  missing: {
    rating: "Yaş sınıfı",
    warnings: "İçerik uyarısı",
    confirmed: "İçerik sınıflandırması onayı",
    template: (title: string) => `“${title}” sayfasındaki şablon metni`,
  },
};

export const writerMessages = {
  workNotFound: "Eser bulunamadı veya bu eseri düzenleme yetkin yok.",
  titleLength: "Başlık 1–200 karakter olmalıdır.",
  itemTitleLength: "Sayfa başlığı 1–200 karakter olmalıdır.",
  subtitleLength: "Alt başlık en fazla 280 karakter olabilir.",
  genre: "Geçerli bir eser türü seçmelisin.",
  summaryLength: "Özet en fazla 5000 karakter olabilir.",
  completion: "Yazım durumu seçimi geçerli değil.",
  rating: "Eser için bir içerik ve yaş sınıfı seçmelisin.",
  warnings: "13+, 16+ veya 18+ sınıfındaki eser için en az bir içerik uyarısı seçmelisin.",
  confirmation: "İçerik sınıfının eserin en yoğun bölümüne göre seçildiğini onaylamalısın.",
  contentLength: "Sayfa metni çok uzun.",
  formatting: "Metnin biçim bilgisi doğrulanamadı.",
  itemNotFound: "Bu sayfa kitapta bulunamadı. Çöp kutusuna taşınmış olabilir.",
  lastChapter: "Eserde en az bir ana bölüm kalmalıdır.",
  staleOrder: "Kitap sırası başka bir pencerede değişti. Sayfayı yenileyip tekrar dene.",
  trashNotFound: "Bu öğe çöp kutusunda bulunamadı.",
  duplicate: (label: string) => `${label} sayfası zaten kitap yapısında var.`,
  inTrash: (label: string) => `${label} sayfası çöp kutusunda. Oradan geri yükleyebilirsin.`,
  saved: "Eser bilgileri kaydedildi.",
  unsaved: {
    title: "Kaydedilmemiş değişiklikler",
    text: "Bu sayfada yazdıkların henüz kaydedilmedi. Çıkarsan kaybolur.",
    stay: "Sayfada Kal",
    leave: "Kaydetmeden Çık",
  },
  cover: {
    missing: "Bir kapak görseli seçmelisin.",
    size: "Kapak dosyası en fazla 3 MB olabilir.",
    type: "Kapak JPG, PNG veya WebP olmalıdır.",
    small: "Kapak en az 800×1200 px olmalıdır.",
    ratio: "Kapak oranı 2:3 olmalıdır. Önerilen ölçü 1200×1800 px.",
  },
  reviewUnavailable: "Eser şu an editör incelemesine gönderilemiyor.",
  reviewClaimed: "Bir editör eseri bu arada aldı; talep artık geri çekilemez.",
  minor: {
    publish: "18+ eser yayımlamak için 18 yaşını doldurmuş olman gerekir. Eserin taslak olarak durur, yazmayı sürdürebilirsin.",
    rating: "Bu eser yayında. 18 yaşını doldurmadan yayındaki eserini 18+ yapamazsın; içeriği gerçekten 18+ ise önce eseri arşivle.",
    sale: "Ücretli satış hazırlamak için 18 yaşını doldurmuş olman gerekir. Eserini ücretsiz yayımlayabilirsin.",
  },
  publish: {
    rating: "Eseri yayınlamadan önce içerik ve yaş sınıfını doğrulamalısın.",
    empty: (title: string) => `“${title}” boş. Bölüm metnini yazdıktan sonra tekrar yayınla.`,
    template: (title: string) =>
      `“${title}” sayfasında doldurulmamış köşeli parantezli alanlar var. Doldur ya da sil, sonra tekrar yayınla.`,
    changed: "Kitap, önizleme açıldıktan sonra değişti. Önizlemeyi yeniden açıp tekrar yayınla.",
    accessPlan: (title: string) =>
      `Ücretli eserde “${title}” bölümü için Ön İzleme veya Kilitli seçimi yapılmadan yayınlanamaz.`,
  },
};

type Section = { label: string; description: string; placeholder: string };

export const sections: Record<SectionKind, Section> = {
  title_page: {
    label: "İç Kapak",
    description: "Kitap adı, yazar adı ve yayınevi bilgileri için ön sayfa",
    placeholder: "İç kapakta yer almasını istediğin ek bilgileri yaz…",
  },
  copyright: {
    label: "Künye",
    description: "Telif, baskı, ISBN, editör ve yayın bilgileri",
    placeholder: "Künye ve telif bilgilerini yaz…",
  },
  dedication: {
    label: "İthaf",
    description: "Kitabın ithaf edildiği kişi veya kişiler",
    placeholder: "İthaf metnini yaz…",
  },
  epigraph: {
    label: "Epigraf",
    description: "Kitabın başındaki kısa alıntı veya söz",
    placeholder: "Epigraf metnini yaz…",
  },
  toc: {
    label: "İçindekiler",
    description: "Yayınla dediğinde kitap sırasına göre otomatik oluşturulur",
    placeholder: "İçindekiler yayın sırasında otomatik hazırlanır.",
  },
  preface: {
    label: "Önsöz",
    description: "Yazarın veya sunan kişinin kitap öncesi açıklaması",
    placeholder: "Önsöz metnini yaz…",
  },
  prologue: {
    label: "Prolog",
    description: "Ana hikâyeden önce gelen giriş bölümü",
    placeholder: "Prolog metnini yaz…",
  },
  epilogue: {
    label: "Epilog",
    description: "Ana hikâyeden sonra gelen kapanış bölümü",
    placeholder: "Epilog metnini yaz…",
  },
  acknowledgements: {
    label: "Teşekkür",
    description: "Kitabın hazırlanmasına katkıda bulunanlara teşekkür",
    placeholder: "Teşekkür metnini yaz…",
  },
  author_bio: {
    label: "Yazar Hakkında",
    description: "Kitabın sonunda yer alan kısa yazar biyografisi",
    placeholder: "Yazar biyografisini yaz…",
  },
};

export const chapterPlaceholder = "Hikâyen burada başlıyor…";
export const emptyContents = "İçindekiler, eser bölümleri eklendikçe otomatik olarak oluşturulur.";

/** Yeni eklenen özel sayfanın başlangıç metni; köşeli ayraçlı yerleri yazar doldurur. */
export function sectionTemplate(kind: SectionKind, work: string, author: string): string {
  const year = new Date().getFullYear();
  const templates: Record<SectionKind, string> = {
    title_page: `${work}\n\n${author}\n\n[Yayınevi / baskı bilgisi — isteğe bağlı]`,
    copyright: `© ${year} ${author}\nTüm hakları saklıdır.\n\nEser: ${work}\nYazar: ${author}\nEditör: [Ad Soyad]\nKapak tasarımı: [Ad Soyad]\nISBN: [Yayınevi tarafından eklenecek]\nBaskı: [1. Baskı · Ay ${year}]\nYayınevi: [Yayınevi adı]\nBasım yeri: [Şehir]`,
    dedication: "[Bu kitabı ithaf etmek istediğin kişi veya kişilere kısa notunu buraya yaz.]",
    epigraph: "“[Alıntı veya kısa söz]”\n\n— [Yazar / kaynak]",
    toc: "",
    preface:
      "Bu kitabı yazma nedenim:\n[Buraya kısa açıklamanı yaz.]\n\nOkura notum:\n[Okurun kitabı okumadan önce bilmesini istediğin şeyi yaz.]",
    prologue: "[Ana hikâyeden önce gelen giriş sahnesini veya anlatıyı buradan başlat.]",
    epilogue: "[Ana hikâyenin ardından gelen kapanış bölümünü buraya yaz.]",
    acknowledgements:
      "Bu kitabın ortaya çıkmasına katkı sağlayanlara teşekkürlerim:\n\n[İsim / kurum — kısa teşekkür notu]",
    author_bio: `${author}\n\n[Kısa yazar biyografisi]\n\n[Edebî ilgi alanları / yayımlanmış eserler]\n\n[Web sitesi veya sosyal medya — isteğe bağlı]`,
  };
  return templates[kind];
}

/** Şablondan kalan köşeli parantezli yönergeler okura görünmemeli. */
export function hasTemplateText(kind: ItemKind, content: string): boolean {
  if (kind === "chapter") return false;
  const prompts = sectionTemplate(kind, "", "").match(/\[[^\]]+\]/g) ?? [];
  return prompts.some((prompt) => content.includes(prompt));
}

export const writerComments = {
  seoTitle: "Yorumlarım | İlkOku",
  eyebrow: "Yazar alanı",
  title: "Yorumlarım",
  text: "Yayımlanmış eserlerine gelen okur yorumlarını takip et. Yanıt yetkisi yalnızca eserin yazarına aittir.",
  stats: {
    total: "Toplam okur yorumu",
    answered: "Yanıtlanan",
    waiting: "Yanıt bekleyen",
    rate: "Yanıt oranı",
    last30Days: "Son 30 gün",
  },
  analysis: {
    title: "Toplu Yorum Analizi",
    text: "Analiz yalnızca sana ait, herkese açık ve yayımlanmış eserlerdeki görünür okur yorumlarını kapsar.",
    empty: "Analiz edilecek görünür okur yorumu henüz bulunmuyor.",
    csv: "Tam CSV İndir",
    report: "PDF Raporu",
  },
  empty: "Yayımlanmış eserlerine henüz okur yorumu gelmedi.",
  answered: "Yanıtlandı",
  waiting: "Yanıt bekliyor",
  reply: {
    open: "Okura Yanıt Ver",
    label: "Yazarın yanıtı",
    placeholder: "Okuruna yanıtını yaz…",
    submit: "Yanıtı Gönder",
    sent: "Yanıtın yayımlandı.",
  },
  invalid: "Yanıtın 3 ile 600 karakter arasında olmalı.",
  unavailable: "Bu yorum artık yayında değil.",
  alreadyAnswered: "Bu yoruma zaten yanıt verdin.",
  report: {
    seoTitle: "Yorum Analizi Raporu | İlkOku",
    eyebrow: "İlkOku · Yazar Alanı",
    title: "Toplu Yorum Analizi",
    csv: "Tam Veriyi CSV İndir",
    works: "Eser Bazında Yorum Dağılımı",
    empty: "Raporlanacak görünür okur yorumu bulunmuyor.",
    columns: ["Eser", "Toplam", "Yanıt bekleyen", "Yanıt oranı"],
    back: "Yorumlara Dön",
    print: "PDF Olarak Kaydet / Yazdır",
  },
  csvColumns: [
    "Yorum ID",
    "Eser",
    "Bölüm",
    "Okur",
    "Kullanıcı adı",
    "Yorum",
    "Yorum tarihi",
    "Yazar yanıtladı",
    "Yazar yanıtı",
    "Yanıt tarihi",
  ],
};

export const editWork = {
  seoTitle: "Eser Düzenle | İlkOku",
  eyebrow: "Eser Sayfası · Düzenle",
  reader: "Okur Görünümü",
  activate: "Eseri Aktif Et",
  deactivate: "Eseri Pasife Al",
  deactivateQuestion: "Pasif eser okurlara görünmez; sen yazmayı sürdürebilirsin. Pasife alınsın mı?",
  deactivated: "Eser pasife alındı.",
  activated: "Eser yeniden aktif.",
  visibility: { open: "Herkese açık", inactive: "Okurlara kapalı (pasif)", own: "Yalnızca sen" },
  closing: {
    title: "Eseri kapatmak",
    inactive: "Pasife almak geçicidir: eser okurdan gizlenir, süren editör ve yayınevi işleri durmaz, tek tuşla geri açılır.",
    archive:
      "Arşivlemek kaldırmaktır: bekleyen editör ve yayınevi süreçleri biter. Arşivden çıkardığın eser taslak olur, okura açmak için yeniden yayınlaman gerekir.",
    remove: "Hiç yayımlamadığın taslağı Eserlerim sayfasından silebilirsin.",
  },
  details: {
    eyebrow: "Eser yönetimi",
    title: "Eser Bilgileri",
    subtitle: "Alt Başlık (opsiyonel)",
    progress: {
      label: "Yazım durumu",
      hint: "Kitabının sayfasında okura gösterilir. Seçmezsen hiçbir şey yazmaz.",
      options: { "": "Belirtme", ongoing: "Sürüyor", completed: "Tamamlandı" },
    },
    submit: "Eser Bilgilerini Kaydet",
  },
  structure: {
    eyebrow: "Kapak → Ek sayfalar → Bölümler",
    title: "Kitap Yapısı",
    show: "Bölümleri göster",
    hide: "Gizle",
    text: "Sayfa eklemek, sırayı değiştirmek ve metni yazmak için yazı ekranını aç.",
    chapter: "Bölüm",
  },
};

export const writingDesk = {
  seoTitle: "Yazı Ekranı | İlkOku",
  status: {
    saved: "Taslak olarak kaydedildi",
    unsaved: "Henüz kaydedilmedi",
    saving: "Kaydediliyor…",
    failed: "Kaydedilemedi",
    stale: "Başka yerde değişti",
  },
  savedPublished: "Kaydedildi, okurda yayındaki hâli duruyor",
  offline:
    "İnternet bağlantın kesildi. Yazdıkların bu ekranda duruyor; bağlantı gelince kendiliğinden kaydedilir.",
  stale: {
    text: "Bu metin, burada açıkken başka bir sekmede ya da cihazda değişti. Hiçbir şey silinmedi; hangisi kalsın?",
    keep: "Bu ekrandaki kalsın",
    open: "Kayıtlı olanı aç",
  },
  back: "Geri",
  save: "Taslak Olarak Kaydet",
  preview: "Yayın Önizleme",
  publish: "Yayınla",
  republish: "Yeniden Yayınla",
  titleNote: "Hikâyenin ritmini bul ve ilk taslağını özgürce yaz.",
  automatic: "Kitap sırasından hazırlanır; önizlemede yenilenir.",
  noFormat: "Özel sayfalar düz yazıdır; kalın, italik, liste gibi biçimler yalnız bölümlerde kullanılır.",
  tools: {
    label: "Yazı araçları",
    noSelection: "Seçim",
    styles: { paragraph: "Paragraf", heading: "Başlık", subheading: "Alt başlık", quote: "Alıntı" },
    alignments: { left: "Sol", center: "Orta", right: "Sağ", justify: "İki yana" },
    find: "Bul / Değiştir",
    sceneBreak: "Sahne Ayracı",
    focus: "Dikkat Modu",
    display: "Görünüm",
  },
  focusMenu: {
    title: "Dikkat Modu menüsü",
    open: "Araçları aç",
    save: "Kaydet",
    fullScreen: "Tam ekran",
    smallScreen: "Tam ekrandan çık",
    leave: "Dikkat Modundan çık",
    words: (count: string, today: string) => `Bu bölümde ${count} kelime, bugün ${today}`,
  },
  toText: "Metne geç",
  typewriter: {
    lineEnd: "Satır sonu",
    keyboardNote: "Sekme tuşu satır başını içeri alır. Yazı alanından çıkmak için önce Escape, sonra sekme tuşuna bas.",
  },
  atmosphere: {
    title: "Atmosfer",
    noGenre: "Tür seçilmedi",
    level: "Atmosferin düzeyi",
    motion: "Hareket",
    typewriter: "Daktilo",
    keySound: "Tuş sesi",
    answers: "Sahne karşılık versin",
    answersHint: "Cümleni bitirince sahnede küçük bir ışık yanar.",
    background: "Arka plan",
    choose: "Kendi görselini seç",
    change: "Görseli değiştir",
    useMood: "Türün sahnesine dön",
    private: "Görselini yalnız sen görürsün, hesabında saklanır.",
    tooLarge: "Bu görsel çok büyük. Daha küçük bir dosya dene.",
    unreadable: "Bu dosya açılamadı. JPG, PNG ya da WebP bir görsel dene.",
    stuck: "Takıldıysan bir düşün",
    another: "Başka bir soru",
    guide: (genre: string) => `${genre} rehberini aç`,
  },
  music: {
    title: "Müziğin",
    note: "Müzik kendi Spotify, Apple Music ya da YouTube hesabından çalar. İlkOku müzik hizmeti vermez.",
    link: "Çalma listenin bağlantısı",
    placeholder: "https://…",
    unknown: "Bu bağlantı tanınmadı. Uygulamada Paylaş’a basıp bağlantıyı kopyala, buraya yapıştır.",
    play: "Oynatıcıyı aç",
    close: "Müziği kapat",
    short: "Şarkılar yarım mı çalıyor?",
    signIn: (service: string) => `Bu tarayıcıda ${service} hesabına giriş yap, sonra oynatıcıyı yenile.`,
    open: (service: string) => `${service} sitesini aç`,
    reload: "Giriş yaptım, yenile",
  },
  outline: {
    title: "Kitap Yapısı",
    show: "Bölümleri göster",
    hide: "Gizle",
    words: "Kitabın toplam kelimesi",
    add: "Kitaba sayfa veya bölüm ekle",
    chapter: { label: "Yeni bölüm", description: "Ana metne yeni bir bölüm ekler" },
    sections: "Ek sayfalar",
    alreadyAdded: "Kitapta var",
    updated: "Son düzenleme",
    remove: "Seçili öğeyi sil",
    trash: "Çöp Kutusu",
    trashEmpty: "Çöp kutusu boş.",
    trashNote: "Bir öğe silindiğinde ya da geri yüklendiğinde eser taslağa döner; okurlara açılması için yeniden yayınlanır.",
    restore: "Geri Yükle",
    empty: "Çöp Kutusunu Boşalt",
    opened: (title: string) => `“${title}” kitaba eklendi ve açıldı.`,
    moved: (title: string, place: number) => `“${title}” ${place}. sıraya taşındı.`,
    removed: (title: string) => `“${title}” çöp kutusuna taşındı.`,
    restored: (title: string) => `“${title}” kitaba geri döndü.`,
    emptied: "Çöp kutusu boşaltıldı.",
    closed: "Kitabın yayından kalktı; okurlara yeniden açmak için Yayınla’ya bas.",
    closing: {
      remove: (title: string) =>
        `Bu eser yayında. “${title}” silinirse kitabın tamamı okurlara kapanır; yeniden yayınlayana kadar kimse okuyamaz.`,
      restore: (title: string) =>
        `Bu eser yayında. “${title}” geri yüklenirse kitabın tamamı okurlara kapanır; yeniden yayınlayana kadar kimse okuyamaz.`,
      confirmRemove: "Sil ve yayından kaldır",
      confirmRestore: "Geri yükle ve yayından kaldır",
    },
    emptyQuestion: "Çöp kutusundaki her şey kalıcı olarak silinir ve geri getirilemez. Boşaltılsın mı?",
  },
  statistics: {
    title: "Yazı İstatistikleri",
    words: "Kelime Sayısı",
    characters: "Karakter Sayısı",
    reading: "Tahmini Okuma Süresi",
    total: "Kitabın toplam kelimesi",
    goal: "Günlük kelime hedefi",
    goalReached: "Hedefini tamamladın",
  },
  readiness: { title: "Yayın Durumu", published: "Yayında ✓", ready: "Hazır ✓", missing: "Eksik", edit: "Düzenle", close: "Kapat" },
  publication: {
    eyebrow: "Yayın öncesi son kontrol",
    title: "Okuyucu Önizlemesi",
    text: "Okurun göreceği canlı kitabı kapaktan başlayarak kontrol et. Kapak sayfa numarasına dahil değildir; içerik sayfa 1’den başlar.",
    back: "Düzenlemeye Dön",
    confirm: "Yayını Onayla",
    cover: "Kapak",
    watermark: "Yayın önizleme",
    outline: "Kitap Yapısı",
    doneTitle: "Tebrikler.",
    doneText: "Hikâyen ilk okurlarını bekliyor.",
    updatedTitle: "Güncellendi.",
    updatedText: "Okurlar artık kitabının yeni hâlini okuyor.",
    notes: "Yayınlamadan önce bil",
    inactive: "Bu eser pasif. Onaylarsan yeniden aktif olur ve okurlara açılır.",
    noCover: "Kapağın yok; okurlar başlığından hazırlanan sade kapağı görür.",
    paid: "Bu eser ücretli hazırlandı. Kilitli bölümleri yalnız eseri edinen okurlar açar.",
    feedback: "Geri Bildirimleri Gör",
    open: "Eseri Gör",
  },
};
