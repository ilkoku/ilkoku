/** Giriş, kayıt ve şifre sayfalarının metinleri. */

export const accountFrame = {
  tagline: "İlk cümle, ilk okurun, ilk adımın.",
  quote: "İyi bir hikâyenin ilk adımı, kendine ait bir yer bulmaktır.",
  security: "Güvenli kimlik doğrulama",
} as const;

type AccountPage = {
  path: string;
  seoTitle: string;
  seoDescription: string;
  eyebrow: string;
  title: string;
  text: string;
  card: { eyebrow: string; title: string; text: string };
  submit: string;
};

export const login: AccountPage & { toRead: string; join: string } = {
  path: "/giris",
  seoTitle: "Giriş Yap | İlkOku",
  seoDescription: "İlkOku hesabına giriş yap ve hikâyene devam et.",
  eyebrow: "Yolculuğuna devam et",
  title: "Hikâyen seni bekliyor.",
  text: "Eserlerine, okuma listene ve İlkOku topluluğuna yeniden bağlan.",
  card: {
    eyebrow: "Tekrar hoş geldin",
    title: "Hesabına giriş yap",
    text: "Yazmaya veya okumaya kaldığın yerden devam et.",
  },
  submit: "Giriş Yap",
  /** Ziyaretçi okumak istediği eserden geldiyse. */
  toRead: "İlkOku’da okumak için üye olman yeterli; üyelik ücretsizdir. Girişten sonra kitabın açılır:",
  join: "Ücretsiz üye ol",
};

type RegisterPage = AccountPage & {
  ageHint: string;
  invited: Record<"editor" | "team", (inviter: string, target: string) => string>;
};

export const register: RegisterPage = {
  path: "/kayit",
  seoTitle: "Hesap Oluştur | İlkOku",
  seoDescription: "İlkOku topluluğuna katıl ve hikâyene yer aç.",
  eyebrow: "İlk cümlene yer aç",
  title: "Burada herkesin bir hikâyesi var.",
  text: "Okur, yazar, editör veya yayınevi olarak İlkOku deneyimine katıl.",
  card: {
    eyebrow: "İlk adım",
    title: "Hesabını oluştur",
    text: "Bilgilerini ve rolünü seç; e-postana gelen bağlantıyla adresini doğrula.",
  },
  submit: "Kayıt Ol",
  invited: {
    editor: (inviter: string, title: string) =>
      `${inviter} seni “${title}” adlı eser için editör olarak davet etti. Kayıttan sonra davetin saklanır: yönetici editörlüğünü onaylayınca seni e-postayla haberdar ederiz.`,
    team: (inviter: string, publisher: string) =>
      `${inviter} seni ${publisher} ekibine davet etti. Aşağıda “Okur” seçili kalsın; yayınevindeki yetkin davetle gelir, ayrıca kurumsal başvuru gerekmez.`,
  },
  ageHint: "Gün, ay ve yıl olarak seç. Üye olmak için 13 yaşını doldurmuş olmalısın. Profilinde gösterilmez.",
};

export const forgotPassword: AccountPage = {
  path: "/sifremi-unuttum",
  seoTitle: "Şifremi Unuttum | İlkOku",
  seoDescription: "İlkOku şifren için güvenli yenileme bağlantısı iste.",
  eyebrow: "Güvenli dönüş",
  title: "Hesabına yeniden ulaş.",
  text: "E-posta adresini gir; güvenli bağlantıyla şifreni yenile.",
  card: {
    eyebrow: "Hesap kurtarma",
    title: "Şifreni yenile",
    text: "Hesabına bağlı e-posta adresine güvenli bir yenileme bağlantısı göndereceğiz.",
  },
  submit: "Yenileme Bağlantısı Gönder",
};

export const newPassword: AccountPage & { requestLink: string } = {
  path: "/sifre-yenile",
  seoTitle: "Yeni Şifre | İlkOku",
  seoDescription: "İlkOku hesabın için yeni bir şifre belirle.",
  eyebrow: "Son adım",
  title: "Yeni şifreni belirle.",
  text: "Güçlü ve yalnızca bu hesapta kullandığın bir şifre seç.",
  card: {
    eyebrow: "Yeni şifre",
    title: "Güvenliğini yenile",
    text: "En az 8 karakter, bir harf ve bir sayı kullan.",
  },
  submit: "Şifreyi Güncelle",
  requestLink: "Yeni bağlantı iste",
};

export const chooseRole = {
  path: "/rol-secimi",
  seoTitle: "Rolünü Seç | İlkOku",
  seoDescription: "İlkOku deneyimindeki rolünü seç ve çalışma alanını önizle.",
  eyebrow: "Sana ait bir başlangıç",
  title: "İlkOku'da seni nasıl görmek isteriz?",
  text: "Rolünü seç; çalışma alanının sana nasıl görüneceğini hemen önizle.",
  note: "Rolünü daha sonra yine buradan değiştirebilirsin. Okuma listen, favorilerin ve eserlerin silinmez; o role dönünce yeniden açılır.",
} as const;

export const passwordRule = "Şifre en az 8 karakter olmalı ve harf ile sayı içermeli.";

/** Formların altında çıkan uyarılar ve bilgiler. */
export const messages = {
  failed: "İşlem tamamlanamadı. Lütfen tekrar dene.",
  signedOut:
    "Oturumun kapanmış. Yazdıkların bu ekranda duruyor: yeni bir sekmede giriş yap, sonra buraya dönüp tekrar dene.",
  nameRequired: "Ad ve soyadını gir.",
  invalidEmail: "Geçerli bir e-posta adresi gir.",
  passwordRequired: "Şifreni gir.",
  weakPassword: passwordRule,
  longPassword: "Şifre en fazla 72 karakter olabilir.",
  passwordsDiffer: "Şifreler birbiriyle eşleşmiyor.",
  invalidRole: "Geçerli bir rol seç.",
  termsRequired: "Kayıt olmak için taahhüdü kabul et.",
  emailTaken: "Bu e-posta adresiyle daha önce hesap oluşturulmuş.",
  invalidInvitation: "Editör daveti geçersiz, süresi dolmuş veya başka bir e-posta adresine gönderilmiş.",
  wrongCredentials: "E-posta veya şifre hatalı.",
  accountClosed: "Bu hesap askıya alınmış ya da kapatılmış. Nedenini öğrenmek için destek@ilkoku.com adresine yaz.",
  registrationClosed: "Yeni üyelik şu anda kapalı. Lütfen daha sonra yeniden dene.",
  tooManyAttempts: "Çok fazla deneme yapıldı. Lütfen 15 dakika sonra tekrar dene.",
  resetSent: "Hesap varsa şifre yenileme bağlantısı e-posta adresine gönderildi.",
  expiredLink: "Şifre yenileme bağlantısının süresi dolmuş. Yeni bağlantı iste.",
  samePassword: "Yeni şifren eskisiyle aynı. Farklı bir şifre belirle.",
  wrongCurrentPassword: "Mevcut şifren hatalı.",
  passwordChanged: "Şifren güncellendi. Diğer cihazlardaki oturumların kapatıldı.",
  alreadyVerified: "E-posta adresin zaten doğrulanmış.",
  verificationWait: "Yeni bağlantı istemeden önce bir dakika bekle.",
  verificationSent: "Doğrulama bağlantısı e-posta adresine gönderildi. Bağlantı 24 saat geçerlidir.",
  verificationNotSent: "Doğrulama e-postası gönderilemedi. Lütfen biraz sonra tekrar dene.",
  roleLocked: "Bu hesabın rolü buradan değiştirilemez.",
  rolePending: "Yönetici incelemesinde bekleyen bir rol başvurun var.",
  companyDetailsClosed: "Düzeltme bekleyen bir yayınevi başvurun bulunmuyor.",
  firstNameShort: "Ad en az 2 karakter olmalı.",
  lastNameShort: "Soyad en az 2 karakter olmalı.",
  fullNameLong: "Ad ve soyad birlikte en fazla 160 karakter olabilir.",
  invalidUsername: "Rumuz 3-30 karakter olmalı; harf, rakam, nokta, tire ve alt çizgi içerebilir.",
  usernameTaken: "Bu rumuz başka bir üye tarafından kullanılıyor.",
  bioLong: "Kısa biyografi en fazla 600 karakter olabilir.",
  expertiseRequired: "Editör başvurusu için en az bir uzmanlık türü seç.",
  invalidWebsite: "Web sitesi adresi http:// veya https:// ile başlamalı.",
  invalidPhoto: "Profil fotoğrafı için geçerli bir bağlantı gir.",
  profileSaved: "Profil bilgilerin kaydedildi.",
  preferencesSaved: "Bildirim tercihlerin kaydedildi.",
} as const;

/** Adresteki `durum` değerine göre giriş ve Hesabım sayfalarının üstünde görünür. */
export const notices: Record<string, string> = {
  "baglanti-gecersiz": "Doğrulama bağlantısı geçersiz veya süresi dolmuş. Hesabım sayfasından yeni bir bağlantı iste.",
  "email-dogrulandi": "E-posta adresin doğrulandı.",
  "email-zaten-dogru": "E-posta adresin zaten doğrulanmış; yapman gereken bir şey yok.",
  "sifre-guncellendi": "Şifren güncellendi. Yeni şifrenle giriş yapabilirsin.",
  "basvuru-yenilendi": "Kurumsal bilgilerin inceleme için yeniden gönderildi.",
};

export const roles = [
  {
    id: "reader",
    icon: "📖",
    title: "Okur",
    text: "Yeni hikâyeler keşfet, bölümleri oku ve yazarlara görüşlerini ilet.",
    preview: {
      title: "Okur keşif alanı",
      text: "İlgini çeken eserleri takip et, kaldığın yerden okumaya devam et ve düşüncelerini paylaş.",
      highlights: ["Kişisel okuma listesi", "Yeni bölüm takibi", "Yazar geri bildirimleri"],
      action: "Okur olarak devam et",
    },
  },
  {
    id: "writer",
    icon: "✍️",
    title: "Yazar",
    text: "Eserini oluştur, bölümlerini geliştir ve ilk okurlarınla buluş.",
    preview: {
      title: "Yazar çalışma alanı",
      text: "Günlük hedefini takip et, eserlerine devam et ve okur geri bildirimlerini tek yerde gör.",
      highlights: ["Odaklı yazma editörü", "Eser gelişim takibi", "Okur ve editör görüşleri"],
      action: "Yazar olarak devam et",
    },
  },
  {
    id: "editor",
    icon: "📝",
    title: "Editör",
    text: "Uzmanlığını paylaş, eserleri değerlendir ve yazarların gelişimine eşlik et.",
    preview: {
      title: "Editör çalışma alanı",
      text: "Uzmanlık profilini görünür kıl, değerlendirme taleplerini incele ve yazarlara yol göster.",
      highlights: ["Mesleki profil", "Değerlendirme talepleri", "Yazar iletişimi"],
      action: "Editör rolü talep et",
    },
  },
  {
    id: "publisher",
    icon: "🏢",
    title: "Yayınevi",
    text: "Yeni yazarları gelişim, okur ve editör verileriyle keşfet.",
    preview: {
      title: "Yayınevi çalışma alanı",
      text: "Popülerliğin ötesine geç, eser potansiyelini dengeli verilerle değerlendir.",
      highlights: ["Gelişim odaklı keşif", "İnceleme listesi", "Yazar iletişim talepleri"],
      action: "Yayınevi rolü talep et",
    },
  },
] as const;

export type RoleId = (typeof roles)[number]["id"];

export const publisherApplication = {
  title: "Kurumsal yayınevi başvurusu",
  text: "Yayınevi rolü, kurumsal bilgiler yönetici tarafından doğrulandıktan sonra etkinleşir. Rumuzunuz yayınevi adı olarak kullanılmaz.",
  contact: { title: "Yetkili kişi", text: "Başvuru ve doğrulama sürecinde iletişime geçilecek kişi." },
  company: { title: "Kurum bilgileri", text: "Yayınevinin resmî ve operasyonel bilgileri." },
  address: { title: "Adres ve faaliyet alanı", text: "Kurumsal adres, yayın kategorileri ve başvuru tercihi." },
  documents: {
    title: "Kurumsal doğrulama",
    text: "Başvuru için belge yüklemeniz gerekmez. Bilgileriniz yönetici tarafından doğrulanır.",
  },
  companyTypes: {
    sole_proprietorship: "Şahıs işletmesi",
    limited: "Limited şirket",
    joint_stock: "Anonim şirket",
    cooperative: "Kooperatif",
    association_foundation: "Dernek veya vakıf iktisadi işletmesi",
    other: "Diğer",
  },
  categories: [
    "Roman",
    "Öykü",
    "Şiir",
    "Çocuk",
    "Genç yetişkin",
    "Bilim kurgu",
    "Fantastik",
    "Polisiye",
    "Kişisel gelişim",
    "Araştırma",
    "Akademik",
    "Diğer",
  ],
} as const;

export const roleNames = {
  reader: "Okur",
  writer: "Yazar",
  editor_pending: "Editör adayı",
  editor: "Editör",
  publisher: "Yayınevi",
  admin: "Yönetici",
} as const;

export const requestStatus = {
  pending: "Yönetici incelemesinde",
  correction: "Düzeltme bekleniyor",
  approved: "Onaylandı",
  rejected: "Reddedildi",
  cancelled: "İptal edildi",
} as const;

export const overview = {
  seoTitle: "Hesabım | İlkOku",
  seoDescription: "İlkOku profilini, bildirim tercihlerini, rol başvurunu ve güvenliğini yönet.",
  eyebrow: "Hesap ve güvenlik",
  title: "Hesabım",
  text: "Kişisel bilgilerini, aktif rolünü, bildirimlerini ve güvenlik ayarlarını tek yerden yönet.",
  sections: {
    overview: { href: "#genel-bakis", label: "Genel Bakış", hint: "Hesap ve rol özeti" },
    email: { href: "#e-posta", label: "E-posta", hint: "Adres ve doğrulama" },
    profile: { href: "#kisisel-bilgiler", label: "Kişisel Bilgiler", hint: "Ad, rumuz ve biyografi" },
    readGenres: { href: "#turler", label: "Okuduğun Türler", hint: "Okuma türlerini seç" },
    expertGenres: { href: "#turler", label: "Uzmanlık Türlerin", hint: "En iyi bildiğin türler" },
    writtenGenres: { href: "#turler", label: "Yazdığın Türler", hint: "Eserlerinden otomatik oluşur" },
    role: { href: "#rol-basvurusu", label: "Rol & Başvurular", hint: "Başvuru ve doğrulama durumu" },
    adult: { href: "#yetiskin-icerik", label: "18+ İçerik", hint: "Yaş bilgisi ve erişim onayı" },
    preferences: { href: "#bildirim-tercihleri", label: "Bildirim Tercihleri", hint: "E-posta ayarları" },
    orders: { href: "/hesabim/odeme-gecmisi", label: "Ödeme Geçmişi", hint: "Sipariş ve ödeme durumları" },
    saleLog: { href: "/hesabim/log", label: "İşlem Geçmişi", hint: "Yayın modeli değişiklikleri" },
    content: { href: "/icerik", label: "İçerik Yönetimi", hint: "Sitedeki metinler ve duyurular" },
    security: { href: "#guvenlik", label: "Güvenlik", hint: "Şifre ve oturum işlemleri" },
    data: { href: "#verilerim", label: "Verilerim", hint: "Kayıtlarını indir" },
    close: { href: "#hesabi-kapat", label: "Hesabı Kapat", hint: "Üyeliğini sonlandır" },
  },
  companyDetails: {
    title: "Yayınevi bilgilerini tamamla",
    text: "Eksik ya da düzeltilmesi istenen bilgileri güncelleyip başvurunu yeniden incelemeye gönder.",
    submit: "Bilgileri incelemeye gönder",
  },
} as const;

export const dataExport = {
  id: "verilerim",
  path: "/hesabim/verilerim/indir",
  eyebrow: "Verilerim",
  title: "Verilerimi indir",
  text: "İlkOku'da sana ait kayıtları tek dosyada indirebilirsin: profilin, okumaların, yorumların, siparişlerin, sözleşmelerin ve yazarsan eserlerinin metni. Dosya tarayıcında açılır, yazdırılabilir.",
  care: "Dosyada kişisel bilgilerin bulunur; ortak kullanılan bir bilgisayarda bırakma.",
  button: "Verilerimi indir",
  signedOut: "Verilerini indirmek için önce giriş yap.",
  file: {
    name: (publicId: string, day: string) => `ilkoku-verilerim-${publicId}-${day}.html`,
    title: "İlkOku verilerim",
    made: (date: string) => `${date} tarihinde hazırlandı.`,
    contents: "İçindekiler",
    sections: {
      account: "Hesap ve profil",
      preferences: "E-posta tercihleri",
      requests: "Rol başvuruları",
      publishers: "Yayınevi üyelikleri",
      works: "Eserlerim",
      texts: "Eserlerimin metni",
      billing: "Fatura bilgilerim",
      reading: "Okumalarım",
      marks: "Kitap işaretlerim ve notlarım",
      favorites: "Favorilerim",
      comments: "Yorumlarım ve yanıtlarım",
      orders: "Siparişlerim",
      contracts: "Sözleşmelerim",
      reports: "Yazdığım editör raporları",
      notifications: "Bildirimlerim",
      activity: "Hesap hareketlerim",
    },
  },
};

export const editorExpertise = {
  title: "Uzmanlığını anlat",
  text: "Yönetici başvurunu bu bilgilerle değerlendirir. Onaylanırsan rumuzun, rumuzun yoksa adın, bu türler ve tanıtımınla Editörler sayfasında yer alır. Türlerini sonradan Hesabım'dan değiştirebilirsin; hepsini kaldırırsan sayfada görünmezsin.",
  genres: "En iyi bildiğin türler",
  bio: {
    label: "Kısa tanıtım",
    hint: "Editörlük deneyimin ve çalışma biçimin. En fazla 600 karakter.",
    placeholder: "Hangi metinlerle çalıştın, bir esere nasıl bakarsın?",
  },
};

export const closeAccount = {
  id: "hesabi-kapat",
  eyebrow: "Hesabı kapat",
  title: "Hesabımı kapat",
  text: "Hesabın kapanınca giriş yapamazsın ve bütün cihazlardaki oturumların biter.",
  effects: {
    all: "Yazdığın yorumlar yerinde kalır; istersen önce “Yorumlarım” sayfasından silebilirsin.",
    writer: "Eserlerin ve yazar sayfan okurlara görünmez olur. Satın alınmış eserler alıcılarında kalır.",
    records: "Kayıtların silinmez. Hesabını yeniden açtırmak ya da verilerinin silinmesini istemek için destek@ilkoku.com adresine yazabilirsin.",
  },
  open: "Hesabımı kapatmak istiyorum",
  password: "Şifren",
  confirm: "Hesabımın kapanacağını anladım.",
  submit: "Hesabımı kapat",
  unconfirmed: "Hesabını kapatmak için onay kutusunu işaretle.",
  obstacles: {
    admin: "Yönetici hesabı buradan kapatılamaz.",
    owner: "Bir yayınevinin sahibisin. Yayınevi sahipsiz kalmasın diye önce destek@ilkoku.com adresine yaz.",
    editor: "Üzerinde süren bir inceleme var. Önce incelemeyi tamamla ya da bırak, sonra hesabını kapatabilirsin.",
  },
};

export const profileForm = {
  eyebrow: "Kişisel bilgiler",
  title: "Profil bilgileri",
  firstName: "Ad",
  lastName: "Soyad",
  username: {
    label: "Rumuz",
    hint: "Zorunlu. Profilinde, eserlerinde ve yorumlarında görünen benzersiz adın.",
    placeholder: "ornek_yazar",
  },
  photo: { label: "Profil fotoğrafı bağlantısı", placeholder: "https://…", hint: "Fotoğrafının internetteki adresi. Boş bırakırsan adının baş harfi görünür." },
  website: { label: "Kişisel web sitesi", placeholder: "https://…" },
  bio: {
    label: "Kısa biyografi",
    hint: "En fazla 600 karakter.",
    placeholder: "Kendini ve edebiyatla ilişkini kısaca anlat.",
  },
  submit: "Profili kaydet",
  genres: {
    expert: {
      title: "Uzmanlık türlerin",
      text: "Editör olarak en iyi bildiğin türleri seç. Editörler sayfasında ve ikinci editör arayan editörlerin listesinde adının yanında görünür. Hiç tür seçmezsen Editörler sayfasında yer almazsın.",
    },
    read: { title: "Okuduğun türler", text: "Okuduğun ya da ilgi duyduğun türleri seç." },
    written: {
      title: "Yazdığın türler",
      text: "Bu liste, keşfe açık eserlerinde seçtiğin türlerden kendiliğinden oluşur.",
      empty: "Keşfe açık bir eserin olmadığı için tür listen henüz oluşmadı.",
    },
    search: "Tür ara",
    searchHint: "Roman, bilim kurgu, şiir…",
    selected: (count: number) => `${count} tür seçildi`,
    groupCount: (selected: number, total: number) => `${selected}/${total} seçili`,
    remove: (genre: string) => `${genre} türünü çıkar`,
    noMatch: "Aramanla eşleşen bir tür bulunamadı.",
  },
} as const;

/** Üyenin kapatabildiği e-postalar; adlar veritabanındaki sütunlardır. */
export const emailPreferences = {
  socialEmail: {
    label: "Yorum ve sosyal hareketler",
    hint: "Yorum yanıtları, yayınevi beğenileri ve takipler.",
  },
  followedContentEmail: {
    label: "Takip ettiğin yazar ve eserler",
    hint: "Favori eserlerinde yeni bölüm, takip ettiğin yazarlarda yeni eser.",
  },
  editorWorkflowEmail: {
    label: "Editör süreci",
    hint: "Editör görevi, inceleme aşaması ve rapor durumu değişiklikleri.",
  },
  publisherWorkflowEmail: { label: "Yayınevi süreci", hint: "Yayınevi başvurusu, teklif ve ekip bildirimleri." },
  dailySummaryEmail: { label: "Günlük performans özeti", hint: "Yazar hesabın için günlük okuma ve etkileşim özeti." },
  weeklySummaryEmail: {
    label: "Haftalık keşif özeti",
    hint: "Takip, keşif ve çalışma alanı hareketlerinin haftalık özeti.",
  },
  productUpdatesEmail: { label: "Ürün duyuruları", hint: "Yeni özellikler ve İlkOku duyuruları." },
} as const;

export type EmailPreference = keyof typeof emailPreferences;

export const preferencesForm = {
  eyebrow: "E-posta bildirimleri",
  title: "Bildirim tercihleri",
  required: {
    label: "Hesap ve güvenlik",
    hint: "Şifre, e-posta doğrulama ve yeni cihaz bildirimleri.",
    state: "Her zaman açık",
  },
  note: "Kapattığın e-postalar sitedeki bildirimlerini etkilemez.",
  submit: "Tercihleri kaydet",
} as const;

export const saleLogPage = {
  seoTitle: "İşlem Geçmişi | Hesabım | İlkOku",
  eyebrow: "Hesabım",
  title: "İşlem geçmişi",
  text: "Eserlerinin yayın modeli değişiklikleri ve yürürlüğe giren onayların, en yenisi üstte.",
  account: "Hesabıma dön",
  empty: { title: "Henüz kayıt yok", text: "Bir eserini ücretli ya da ücretsiz yaptığında değişiklik burada görünür." },
  kinds: { draft: "Taslak değişikliği", effective: "Yürürlük onayı" },
  models: { paid: "Ücretli", free: "Ücretsiz" },
  labels: { model: "Yayın modeli", price: "Fiyat", date: "Tarih" },
} as const;
