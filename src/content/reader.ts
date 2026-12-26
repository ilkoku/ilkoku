import type { ListAddress, SortOption } from "@/lib/reader/filters";

export const memberFrame = {
  release: "İlk sürüm · 2026",
  account: "Okur hesabı",
  workspace: "Çalışma Alanım",
  here: "Buradasın",
  site: "İlkOku ana sayfası",
};

/** Okur alanının sol menüsü; üst çubuktaki yer adı da buradan gelir. */
export const readerNavigation = [
  { label: "Ana Sayfa", href: "/okuyucu", place: "Okuyucu" },
  { label: "Keşfet", href: "/kesfet" },
  { label: "Yazar Keşfet", href: "/yazar-kesfet" },
  { label: "Kütüphanem", href: "/kutuphanem/satin-aldiklarim", place: "Kütüphanem / Satın Aldıklarım" },
  { label: "Favorilerim", href: "/favorilerim" },
  { label: "Okumaya Devam Et", href: "/okumaya-devam" },
  { label: "Tamamlanan Eserler", href: "/tamamlanan-eserler" },
  { label: "Yorumlarım", href: "/yazdigim-yorumlar" },
  { label: "Sözleşme Yönetimi", href: "/sozlesmelerim" },
  { label: "Bildirimler", href: "/bildirimler" },
  { label: "Hesabım", href: "/hesabim" },
] as const;

/** Okur alanı olmayan rollerin ortak sayfalardaki menüsü. */
export const memberNavigation = [
  { label: "Sözleşme Yönetimi", href: "/sozlesmelerim" },
  { label: "Bildirimler", href: "/bildirimler" },
  { label: "Hesabım", href: "/hesabim" },
] as const;

export const desk = {
  seoTitle: "Okuma Masan | İlkOku",
  eyebrow: "Okuma masan",
  greeting: (name: string) => `Hoş geldin, ${name}`,
  text: "Kaldığın eserler masanın üstünde; diğer içerikler raflarda. İhtiyacın olmayan eserleri gizleyip çalışma alanını sade tutabilirsin.",
  links: [
    { label: "Keşfet", href: "/kesfet" },
    { label: "Favorilerim", href: "/favorilerim" },
    { label: "Okumaya Devam Et", href: "/okumaya-devam" },
    { label: "Tamamlananlar", href: "/tamamlanan-eserler" },
  ],
  notes: {
    pending: (role: string) => `${role} başvurun inceleniyor. Sonucu e-postayla ve bildirimle öğreneceksin.`,
    incomplete: (role: string) => `${role} başvurunda tamamlaman gereken bilgiler var.`,
    openRequest: "Başvurunu gör",
    unverified: "E-posta adresin henüz doğrulanmadı.",
    verify: "Adresini doğrula",
  },
  counters: { waiting: "Masada bekleyen eser", fresh: "Yeni keşif", completed: "Son tamamlanan" },
  continue: {
    eyebrow: "Masanın üstünde",
    title: "Okumaya Devam Et",
    href: "/okumaya-devam",
    empty: {
      title: "Okuma masan şu an boş",
      text: "Bir eseri açtığında son kaldığın bölüm burada masanın üstüne gelir.",
      action: { label: "Masana bir eser seç", href: "/kesfet" },
    },
    cleared: {
      title: "Masandaki eserleri temizledin",
      text: "Gizlediğin eserleri aşağıdaki Gizlenen Eserler menüsünden geri getirebilirsin.",
    },
  },
  shelves: {
    fresh: {
      label: "Yeni Hikâyeler",
      eyebrow: "Yeni hikâyeler",
      title: "Yeni Eklenen Eserler",
      href: "/kesfet",
      empty: { title: "Henüz yeni eser bulunmuyor", text: "Yayımlanan yeni eserler burada yer alacak." },
    },
    inReview: {
      label: "Profesyonel Değerlendirme",
      eyebrow: "Profesyonel değerlendirme",
      title: "Profesyonel Editör İncelemesindeki Eserler",
      href: undefined,
      empty: {
        title: "Henüz incelemedeki eser bulunmuyor",
        text: "Profesyonel editör incelemesine alınan eserler burada yer alacak.",
      },
    },
    reviewed: {
      label: "Editör Seçkisi",
      eyebrow: "Editör seçkisi",
      title: "Profesyonel Editör Tarafından İncelenen Eserler",
      href: undefined,
      empty: {
        title: "Henüz incelenmiş eser bulunmuyor",
        text: "Profesyonel editör incelemesi tamamlanan eserler burada yer alacak.",
      },
    },
    completed: {
      label: "Okuma Arşivin",
      eyebrow: "Okuma arşivin",
      title: "Tamamlanan Eserler",
      href: "/tamamlanan-eserler",
      empty: {
        title: "Henüz tamamladığın bir eser yok",
        text: "Bir eserin son bölümünü tamamladığında eser burada görünecek.",
      },
    },
  },
  clearedShelf: {
    title: "Bu raftaki eserleri temizledin",
    text: "Gizlediğin eserleri Gizlenen Eserler menüsünden geri getirebilirsin.",
  },
  hidden: { title: "Gizlenen Eserler", empty: "Gizlenmiş eser yok.", restore: "Geri getir" },
} as const;

type Empty = { title: string; text: string };

/** Süzgeçli bir okur listesinin adresi ve metinleri. */
export type ListPage = ListAddress & {
  seoTitle: string;
  eyebrow: string;
  title: string;
  text: string;
  filterTitle: string;
  filterHint: string;
  placeholder?: string;
  /** Filtre masası süzgeç seçilmeden de açık dursun mu? */
  isDeskOpen?: boolean;
  noun: "eser" | "yazar";
  empty: Empty;
  noMatch: Empty;
};

const publishSorts: SortOption[] = [
  { value: "newest", label: "En yeni yayımlanan" },
  { value: "updated", label: "Son güncellenen" },
];

const authorSorts: SortOption[] = [
  { value: "recent", label: "Son eser yayımlayan" },
  { value: "most_works", label: "En çok eşleşen eser" },
  { value: "az", label: "A–Z" },
];

const workPlaceholder = "Eser, yazar veya rumuz ara";

const noMatchingWork = {
  title: "Eşleşen eser bulunamadı",
  text: "Arama sözünü ya da süzgeçleri değiştirerek yeniden dene.",
};

const noMatchingAuthor = {
  title: "Eşleşen yazar bulunamadı",
  text: "Aramayı ya da süzgeçleri değiştirerek yeniden dene.",
};

export const discoverPage: ListPage = {
  path: "/kesfet",
  sorts: publishSorts,
  seoTitle: "Keşfet | İlkOku",
  eyebrow: "Okur · Eser Havuzu · Keşif",
  title: "Eser Keşfet",
  text: "Yayındaki eserlerde ara, türüne göre daralt; beğendiğini favorine ekle ya da hemen okumaya başla.",
  filterTitle: "Aradığın eseri daralt",
  filterHint: "Süzgeç seçmediğin için bütün eserleri görüyorsun.",
  isDeskOpen: true,
  placeholder: workPlaceholder,
  noun: "eser",
  empty: noMatchingWork,
  noMatch: noMatchingWork,
};

export const authorsPage: ListPage = {
  path: "/yazar-kesfet",
  sorts: authorSorts,
  seoTitle: "Yazar Keşfet | İlkOku",
  eyebrow: "Okur · Yazar Havuzu · Keşif",
  title: "Yazar Keşfet",
  text: "Eseri yayında olan yazarlara bak; ilgini çekeni favorine ekle, yeni eser yayımladığında haberin olsun.",
  filterTitle: "Yazarları filtrele",
  filterHint: "Süzgeç seçmediğin için eseri yayında olan bütün yazarları görüyorsun.",
  isDeskOpen: true,
  placeholder: "Yazar adı, rumuz veya eser ara",
  noun: "yazar",
  empty: noMatchingAuthor,
  noMatch: noMatchingAuthor,
};

export const continuePage: ListPage = {
  path: "/okumaya-devam",
  sorts: [
    { value: "recent", label: "Son okunan" },
    { value: "progress", label: "En çok ilerlenen" },
    { value: "az", label: "A–Z" },
  ],
  seoTitle: "Okumaya Devam Et | İlkOku",
  eyebrow: "Okuma listen",
  title: "Okumaya Devam Et",
  text: "Başladığın eserleri kaldığın yerden sürdür.",
  filterTitle: "Devam ettiğin eserleri daralt",
  filterHint: "Başladığın bütün eserleri görüyorsun.",
  placeholder: workPlaceholder,
  noun: "eser",
  empty: {
    title: "Şu an yarıda bıraktığın bir eser yok",
    text: "Bir eseri açtığında son kaldığın bölüm burada görünecek.",
  },
  noMatch: {
    title: "Eşleşen eser bulunamadı",
    text: "Süzgeçleri değiştirip yeniden dene.",
  },
};

export const completedPage: ListPage = {
  path: "/tamamlanan-eserler",
  sorts: [
    { value: "completed", label: "Son tamamlanan" },
    { value: "updated", label: "Son güncellenen" },
    { value: "az", label: "A–Z" },
  ],
  seoTitle: "Tamamlanan Eserler | İlkOku",
  eyebrow: "Okuma arşivin",
  title: "Tamamlanan Eserler",
  text: "Bitirdiğin eserler. İstediğini baştan okuyabilirsin.",
  filterTitle: "Tamamlanan eserleri daralt",
  filterHint: "Bitirdiğin bütün eserleri görüyorsun.",
  placeholder: workPlaceholder,
  noun: "eser",
  empty: {
    title: "Henüz tamamladığın bir eser yok",
    text: "Bir eserin son bölümünü tamamladığında eser burada görünecek.",
  },
  noMatch: {
    title: "Eşleşen eser bulunamadı",
    text: "Süzgeçleri değiştirip yeniden dene.",
  },
};

export const favoriteWorksPage: ListPage = {
  path: "/favorilerim",
  sorts: publishSorts,
  seoTitle: "Favorilerim | İlkOku",
  eyebrow: "Okuma listen",
  title: "Favorilerim",
  text: "Sonra dönmek istediğin eserler ve yeni yayınlarını izlediğin yazarlar.",
  filterTitle: "Favori eserlerini daralt",
  filterHint: "Bütün favori eserlerini görüyorsun.",
  placeholder: workPlaceholder,
  noun: "eser",
  empty: {
    title: "Henüz favori eserin yok",
    text: "Keşfet’ten ya da eserin sayfasından ♡ ile eser ekleyebilirsin.",
  },
  noMatch: {
    title: "Eşleşen favori eser bulunamadı",
    text: "Süzgeçleri değiştirip yeniden dene.",
  },
};

export const favoriteAuthorsPage: ListPage = {
  ...favoriteWorksPage,
  sorts: authorSorts,
  fixed: { tip: "yazar" },
  filterTitle: "Favori yazarlarını daralt",
  filterHint: "Bütün favori yazarlarını görüyorsun.",
  placeholder: "Yazar, rumuz veya eser ara",
  noun: "yazar",
  empty: {
    title: "Henüz favori yazarın yok",
    text: "Bir yazarı favorine eklediğinde burada görünür; yeni bir eser yayımladığında bildirim alırsın.",
  },
  noMatch: {
    title: "Eşleşen favori yazar bulunamadı",
    text: "Süzgeçleri değiştirip yeniden dene.",
  },
};

export const discoverLinks = [
  { label: "Eserler", href: "/kesfet" },
  { label: "Yazarlar", href: "/yazar-kesfet" },
  { label: "Favorilerim", href: "/favorilerim" },
  { label: "Okumaya Devam", href: "/okumaya-devam" },
];

export const authorLinks = [
  { label: "Eserler", href: "/kesfet" },
  { label: "Yazarlar", href: "/yazar-kesfet" },
  { label: "Favori Yazarlarım", href: "/favorilerim?tip=yazar" },
  { label: "Okumaya Devam", href: "/okumaya-devam" },
];

export const adultNotice = {
  eyebrow: "18+ içerik tercihi",
  title: "18+ eserler gösterilmiyor",
  text: "Yaşın 18+ eserlere uygun. Burada görmek istersen onay ver.",
  action: "18+ içerikleri aç",
};

export const ownComments = {
  seoTitle: "Yorumlarım | İlkOku",
  eyebrow: "Okur görüşlerin",
  title: "Yorumlarım",
  text: "Eserlere yazdığın yorumlar ve aldığın yanıtlar. Dilediğin yorumu düzeltebilir ya da silebilirsin.",
  open: "Bölümde gör",
  answered: (comment: string) => `Yanıtladığın yorum: “${comment.length > 160 ? `${comment.slice(0, 160).trimEnd()}…` : comment}”`,
  hidden: "Bu yorum yönetim kararıyla okurlara gösterilmiyor.",
  empty: { title: "Henüz yorum yazmadın", text: "Bir bölümü okuduktan sonra sayfanın altından görüşünü yazabilirsin." },
};

export const library = {
  seoTitle: "Satın Aldıklarım | İlkOku",
  eyebrow: "Kütüphanem",
  title: "Satın Aldıklarım",
  text: "Satın aldığın ya da kampanyayla ücretsiz edindiğin eserler. Okumakta olduğun öteki eserler “Okumaya Devam Et” sayfasında.",
  back: "Okuma masama dön",
  empty: "Burada satın aldığın ve ücretsiz edindiğin eserler durur. Henüz böyle bir eserin yok.",
  purchased: "Satın alındı",
  granted: "Erişim hakkı",
  read: "Kitabı aç",
};

export const notificationsPage = {
  seoTitle: "Bildirimler | İlkOku",
  title: "Bildirimler",
  text: "Eserler, yorumlar, yayın ve hesap etkinlikleriyle ilgili güncellemeler.",
  empty: { title: "Bildirim yok", text: "Yeni gelişmeler burada gösterilecek." },
  list: { all: "Tümü", unread: "Okunmamış", markAll: "Hepsini okundu yap", noUnread: "Okunmamış bildirim yok." },
};

export const ageGate = {
  birth: {
    seoTitle: "Yaş Doğrulama | İlkOku",
    step: "Yaş bilgisi",
    title: "Doğum tarihini gir",
    text: "İlkOku, içerik yaş sınıflarını doğru uygulayabilmek için doğum tarihini bir kez ister. 18+ eserler için ayrıca onayın sorulur.",
    label: "Doğum tarihi",
    hint: "Gün, ay ve yıl olarak seç. Yalnızca yaşını hesaplamak için kullanılır, profilinde gösterilmez. Sonradan değiştirilemez, doğru yaz.",
    submit: "Kaydet ve devam et",
    back: "← Ana sayfaya dön",
    invalid: "Geçerli bir doğum tarihi gir.",
    tooYoung: "İlkOku'ya 13 yaşını dolduranlar üye olabilir.",
    underage: {
      title: "Üyelik yaşın henüz dolmadı",
      text: "İlkOku'ya 13 yaşını dolduranlar üye olabilir. Hesabın duruyor; 13 yaşını doldurduğun gün alanların kendiliğinden açılır.",
      account: "Hesabım",
    },
  },
  consent: {
    seoTitle: "18+ İçerik Onayı | İlkOku",
    step: "18+ onayı",
    title: "18+ içerik erişimi",
    paragraphs: [
      "Yaşın 18+ eserler için uygun. Bu eserleri Keşfet'te görmek ve okumak için ayrıca onay vermen gerekir.",
      "İstediğin zaman Hesabım sayfasından kapatabilirsin.",
    ],
    label: "18+ içerikleri görmek ve okumak istiyorum.",
    submit: "Onayla ve devam et",
    decline: "Şimdi değil",
    required: "Devam etmek için onay kutusunu işaretle.",
  },
  settings: {
    eyebrow: "18+ içerik erişimi",
    open: { title: "Açık", text: "18+ eserler Keşfet'te görünür ve okunabilir. Onayını istediğin zaman geri alabilirsin." },
    closed: { title: "Kapalı", text: "18+ eserler sana gösterilmez. Açmak için ayrıca onay vermen gerekir." },
    underage: { title: "Kapalı", text: "Bu erişim 18 yaşını doldurmuş üyelere açılır." },
    unknown: { title: "Yaş bilgisi yok", text: "18+ içerik erişimi için önce doğum tarihini bildirmen gerekir." },
    enable: "18+ içerikleri aç",
    verify: "Yaş bilgimi doğrula",
    revoke: "18+ erişimini kapat",
  },
  revoked: "18+ içerik erişimi kapatıldı.",
};

export const accessDenied = {
  seoTitle: "Erişim Yetkisi | İlkOku",
  eyebrow: "Erişim yetkisi",
  title: "Bu sayfa hesabına açık değil",
  text: "Sayfalar hesabının rolüne göre açılır. Gitmek istediğin alan şu anki rolünle görüntülenemiyor.",
  adultTitle: "18+ içerik erişimi kapalı",
  adultText: "Bu eser 18 yaşını doldurmuş okurlara açıktır; hesabındaki yaş bilgisi buna uygun değil.",
  role: "Hesabının rolü",
  area: "Açmak istediğin alan",
  home: "Kendi alanıma dön",
  account: "Hesabım",
  roles: { text: "Okur, yazar ve editör rolünü Hesabım sayfasından değiştirebilirsin.", link: "Rolümü değiştir" },
  view: { text: "Yönetici hesabındasın. Bu alanı Rol görünümüyle açabilirsin.", link: "Rol görünümünü aç" },
  permission: { text: "Bu sayfayı açan yetki sende yok. Yetkiyi yayınevinin sahibi ya da yöneticisi verir.", link: "Yetkilerimi gör" },
  sources: {
    reader: "Okur",
    writer: "Yazar",
    editor: "Editör",
    approved: "Onaylı editör",
    publisher: "Yayınevi",
    "publisher-permission": "Yayınevi yetkisi",
    "18-plus": "18+ içerik",
    bildirimler: "Bildirimler",
    icerik: "İçerik ekibi",
    yonetim: "Yönetici",
  } as Record<string, string>,
};

/** Kitabın bölüm dışındaki sayfaları. */
export const bookSections: Record<string, string> = {
  title_page: "İç Kapak",
  copyright: "Künye",
  dedication: "İthaf",
  epigraph: "Epigraf",
  toc: "İçindekiler",
  preface: "Önsöz",
  prologue: "Prolog",
  epilogue: "Epilog",
  acknowledgements: "Teşekkür",
  author_bio: "Yazar Hakkında",
};

export const readingPage = {
  seoTitle: "Okuma | İlkOku",
  watermark: "İlkOku güvenli okuma",
  progress: {
    waiting: "Okudukça kaldığın yer kaydedilir",
    idle: "Okuma ilerlemen",
    saving: "İlerleme kaydediliyor…",
    saved: "Kaldığın yer kaydedildi",
    completed: "Eser tamamlandı",
    failed: "İlerleme kaydedilemedi",
    signedOut: "Oturumun kapanmış, ilerlemen kaydedilmiyor",

  },
  signIn: "Giriş yap",
  authorPages: "Yazarın seçtiği yazı ve boyutla görüyorsun. Yazıyı büyütmek için “Kitap” yazısını seç.",
  ending: {
    title: "Yayındaki son sayfadasın",
    text: "Eser hakkındaki görüşünü aşağıdaki bölüm yorumlarına yazabilirsin.",
    guest: "Eserin yayımlanan bölümleri burada bitiyor.",
    link: "Eser sayfasına dön →",
  },
  comments: {
    eyebrow: "Okur görüşleri",
    title: "Bölüm Yorumları",
    formTitle: "Görüşünü Yaz",
    label: "Yorumun",
    placeholder: "Bu bölüm sende nasıl bir iz bıraktı?",
    left: (count: number) => (count === 0 ? "Sınıra ulaştın, 600 karakter yazdın." : `${count} karakter daha yazabilirsin`),
    shownAs: (name: string) => `Yorumun herkese “${name}” adıyla görünür.`,
    changeName: "Rumuz seç ya da değiştir",
    submit: "Yorum Gönder",
    empty: "Bu bölüm için henüz okur yorumu yok.",
    authorReply: "Yazarın Yanıtı",
    invalid: "Yorumun 3 ile 600 karakter arasında olmalı.",
    unavailable: "Bu bölüm artık yayında değil.",
    sent: "Yorumun yayımlandı.",
    reply: {
      open: "Yanıtla",
      label: "Yanıtın",
      placeholder: "Bu yoruma ne demek istersin?",
      submit: "Yanıtı gönder",
      sent: "Yanıtın yayımlandı.",
    },
    replyClosed: "Bu yoruma artık yanıt yazılamıyor. Sayfayı yenile.",
    replyNews: {
      owner: (work: string) => ({ title: "Yorumuna yanıt geldi", message: `"${work}" eserindeki yorumuna bir okur yanıt verdi.` }),
      participant: (work: string) => ({
        title: "Katıldığın konuşmaya yanıt geldi",
        message: `"${work}" eserinde yanıt yazdığın yorumun altına yeni bir yanıt geldi.`,
      }),
    },
    missing: "Bu yorum silinmiş. Sayfayı yenile.",
    hidden: "Yönetimin gizlediği yorum düzeltilemez; istersen silebilirsin.",
    readersOnly: "Yorumları okur ve editör hesapları yazar.",
    answerFromDesk: "Bu senin eserin. Yorumları “Okur Yorumları” sayfandan yanıtlayabilirsin.",
    openDesk: "Okur Yorumları’nı aç",
    own: {
      edit: "Düzelt",
      save: "Değişikliği kaydet",
      edited: "Yorumun düzeltildi.",
      editedMark: "düzeltildi",
      remove: "Sil",
      confirm: "Yorumun ve altındaki yanıtlar kalıcı olarak silinir.",
      confirmReply: "Yanıtın kalıcı olarak silinir.",
      confirmButton: "Evet, yorumumu sil",
      deleted: "Yorumun silindi.",
    },
    report: {
      open: "Bildir",
      text: "Yorumu yönetim inceler. Kimin bildirdiği yazana söylenmez.",
      reason: "Neden bildiriyorsun?",
      submit: "Yorumu bildir",
      sent: "Teşekkürler, yorumu inceleyeceğiz.",
      repeated: "Bu yorumu daha önce bildirdin.",
      own: "Kendi yorumunu bildiremezsin.",
      unavailable: "Bu yorum artık yayında değil.",
      invalid: "Bir neden seç.",
    },
  },
  marks: {
    title: "Araçlar",
    note: "Sadece sen görürsün",
    move: "Araç kutusunu taşı (ok tuşlarıyla da taşınır)",
    close: "Araçları kapat",
    tools: {
      highlight: { label: "Vurgula", hint: "Vurgulamak istediğin metni seç." },
      underline: { label: "Altını Çiz", short: "Çiz", hint: "Altını çizmek istediğin metni seç." },
      pin: { label: "İğne", hint: "İğneyi koymak istediğin yere dokun." },
      reading_position: { label: "Kaldığım Yer", short: "Yerim", hint: "Kaldığın yere dokun; eski yerin yenilenir." },
      note: { label: "Not", hint: "Not bağlamak istediğin metni seç." },
      eraser: { label: "Silgi", hint: "Silmek istediğin işarete dokun." },
    },
    apply: "Seçimi kullan",
    pageStart: "Bu sayfanın başına koy",
    idle: "İşaretlerin yalnız sana görünür.",
    list: {
      label: "İşaretlerim",
      short: "Liste",
      empty: "Bu bölümde henüz işaretin yok.",
      count: (count: number) => `${count} kişisel işaret`,
      clear: "Tümünü temizle",
      confirm: "Bu bölümdeki bütün işaretlerin silinsin mi?",
      yes: "Evet, sil",
      no: "Vazgeç",
      remove: "İşareti sil",
      lost: "Yazar bu metni değiştirdi",
      kinds: {
        highlight: "Vurgu",
        underline: "Alt çizgi",
        pin: "İğne",
        reading_position: "Kaldığım yer",
        note: "Not",
      },
    },
    composer: {
      title: "Notun",
      placeholder: "Bu kısım hakkındaki notunu yaz…",
      save: "Kaydet",
      cancel: "Vazgeç",
      remove: "Notu sil",
    },
    saved: "İşaretin kaydedildi.",
    removed: "İşaret silindi.",
    cleared: "Bu bölümdeki işaretlerin silindi.",
    outside: "Seçim kitap metninin içinde olmalı.",
    invalidNote: "Not 1 ile 1200 karakter arasında olmalı.",
    tooLong: "Tek seferde en fazla 8000 karakter seçilebilir.",
    unavailable: "Bu sayfaya şu anda işaret konamıyor.",
  },
};
