import type { NavigationItem } from "@/lib/member-navigation";
import type { ListPage } from "@/content/reader";

export const editorAccount = "Editör hesabı";

export const reviewPaths = {
  first: "/editor/incelemeler?asama=birinci",
  second: "/editor/incelemeler?asama=ikinci",
  completed: "/editor/incelemeler?durum=tamamlanan",
} as const;

export const editorNavigation: readonly NavigationItem[] = [
  { group: "Keşif", label: "Eser Keşfet", href: "/editor/kesfet", place: "Editör / Keşfet" },
  { label: "Yazar Keşfet", href: "/editor/yazarlar", place: "Editör / Yazarlar" },
  { label: "Favorilerim", href: "/editor/favoriler", place: "Editör / Favorilerim" },
  { label: "Editör Seçkilerim", href: "/editor/seckiler", place: "Editör / Editör Seçkilerim" },
  { label: "Bana Önerilenler", href: "/editor/onerilenler", place: "Editör / Bana Önerilenler" },
  { group: "Çalışma alanı", label: "Genel Editör Havuzu", href: "/editor/talepler", place: "Editör / Talepler" },
  { label: "Yayınevi Editör Talepleri", href: "/editor/yayinevi-talepleri", place: "Editör / Yayınevi Talepleri" },
  { label: "1. Editör İncelemelerim", href: reviewPaths.first, place: "Editör / İncelemelerim" },
  { label: "2. Editör İncelemelerim", href: reviewPaths.second, place: "Editör / İncelemelerim" },
  { label: "Tamamlanan İncelemeler", href: reviewPaths.completed, place: "Editör / İncelemelerim" },
  { label: "Sözleşme Yönetimi", href: "/sozlesmelerim" },
  { label: "Bildirimler", href: "/editor/bildirimler", place: "Editör / Bildirimler" },
  { label: "Profilim", href: "/editor/profil", place: "Editör / Profil" },
];

export const editorEyebrow = "İlkOku Editör Sistemi";

export const editorDiscoverLinks = [
  { label: "Eserler", href: "/editor/kesfet" },
  { label: "Yazarlar", href: "/editor/yazarlar" },
  { label: "Favoriler", href: "/editor/favoriler" },
  { label: "Seçkiler", href: "/editor/seckiler" },
];

const noMatchingWork = {
  title: "Eşleşen eser bulunamadı",
  text: "Süzgeçleri değiştirip yeniden deneyin.",
};
const noMatchingAuthor = {
  title: "Eşleşen yazar bulunamadı",
  text: "Aramayı ya da süzgeçleri değiştirip yeniden deneyin.",
};
/** Bu listelerin sırası sabittir; seçim yalnız adres üretimi için gerekir. */
const latestFirst = [{ value: "updated", label: "Son güncellenen" }];

export const editorWorksPage: ListPage = {
  path: "/editor/kesfet",
  sorts: latestFirst,
  fields: ["search", "genre", "rating", "language", "length", "review"],
  isDeskOpen: true,
  seoTitle: "Editör Keşfet | İlkOku",
  eyebrow: "Editör · Eser Havuzu · Keşif",
  title: "Eser Keşfet",
  text: "Yayındaki eserlere bakın; editör durumunu ve okur ilgisini yan yana görün.",
  filterTitle: "Eserleri daraltın",
  filterHint: "Süzgeç seçmediğiniz için bütün eserleri görüyorsunuz.",
  placeholder: "Eser, yazar veya rumuz ara",
  noun: "eser",
  empty: noMatchingWork,
  noMatch: noMatchingWork,
};

export const editorAuthorsPage: ListPage = {
  path: "/editor/yazarlar",
  sorts: [{ value: "recent", label: "Son eser yayımlayan" }],
  fields: ["search", "genre", "rating", "city"],
  isDeskOpen: true,
  seoTitle: "Yazar Keşfet | İlkOku",
  eyebrow: "Editör · Yazar Havuzu · Keşif",
  title: "Yazar Keşfet",
  text: "Yayında eseri olan yazarlara, eserlerine ve gördükleri ilgiye bakın.",
  filterTitle: "Yazarları daraltın",
  filterHint: "Süzgeç seçmediğiniz için bütün yazarları görüyorsunuz.",
  placeholder: "Yazar, rumuz veya eser",
  noun: "yazar",
  empty: noMatchingAuthor,
  noMatch: noMatchingAuthor,
};

export const editorFavoritesPage: ListPage = {
  path: "/editor/favoriler",
  sorts: latestFirst,
  fields: ["search", "genre", "rating", "review"],
  isDeskOpen: true,
  seoTitle: "Favorilerim | İlkOku",
  eyebrow: editorEyebrow,
  title: "Favorilerim",
  text: "Favoriye aldığınız eserler. Buradan incelemeye alabilir ya da başka bir editöre önerebilirsiniz.",
  filterTitle: "Favori eserlerinizi daraltın",
  filterHint: "Bütün favori eserlerinizi görüyorsunuz.",
  placeholder: "Eser, yazar veya rumuz ara",
  noun: "eser",
  empty: { title: "Henüz favori yok", text: "Keşfet alanından yakından izlemek istediğiniz eserleri ekleyin." },
  noMatch: { title: "Eşleşen favori eser bulunamadı", text: "Süzgeçleri değiştirip yeniden deneyin." },
};

export const editorSelectionsPage: ListPage = {
  path: "/editor/seckiler",
  sorts: latestFirst,
  fields: ["search", "genre", "rating"],
  isDeskOpen: true,
  seoTitle: "Editör Seçkilerim | İlkOku",
  eyebrow: editorEyebrow,
  title: "Editör Seçkilerim",
  text: "İncelemesini tamamladığınız, yayındaki eserler. Bir incelemeyi bitirdiğinizde eser buraya kendiliğinden eklenir.",
  filterTitle: "Seçkinizdeki eserleri daraltın",
  filterHint: "İncelemesini tamamladığınız bütün eserleri görüyorsunuz.",
  placeholder: "Eser veya yazar ara",
  noun: "eser",
  empty: { title: "Seçkiniz henüz boş", text: "Tamamladığınız profesyonel incelemeler burada görünür." },
  noMatch: { title: "Eşleşen seçki eseri bulunamadı", text: "Süzgeçleri değiştirip yeniden deneyin." },
};

export const recommendationsPage = {
  path: "/editor/onerilenler",
  seoTitle: "Bana Önerilenler | İlkOku",
  title: "Bana Önerilenler",
  text: "Diğer editörlerin okumanız için paylaştığı eserler.",
  empty: { title: "Yeni öneri yok", text: "Editörlerden gelen eser önerileri burada görünür." },
};

export const poolPage = {
  path: "/editor/talepler",
  seoTitle: "Genel Editör Havuzu | İlkOku",
  title: "Genel Editör Havuzu",
  adultNote: "Bu eser 18+. Okuyabilmek için 18+ içerik onayını da vermeniz istenecek.",
  adultOnly: "18+ eser: 18 yaşını doldurmuş editörlere açık",
  text: "Yazarların inceleme istediği eserler. Görevi ilk alan editör üstlenir.",
  first: {
    title: "1. Editör Havuzu",
    text: "Henüz birinci editör tarafından alınmamış profesyonel inceleme talepleri.",
    empty: {
      title: "Bekleyen birinci editör talebi bulunmuyor",
      text: "Yeni talepler oluştuğunda bu havuzda listelenecek.",
    },
    claim: "Profesyonel İncelemeye Al",
    question: (title: string) => `“${title}” yalnızca size atanacak ve yazar bilgilendirilecek.`,
  },
  second: {
    title: "2. Editör Havuzu",
    text: "Birinci incelemesi tamamlanmış ve bağımsız ikinci editör bekleyen eserler.",
    empty: {
      title: "Bekleyen ikinci editör görevi bulunmuyor",
      text: "Birinci editör tarafından genel havuza bırakılan ikinci inceleme görevleri burada listelenecek.",
    },
    claim: "İkinci İncelemeyi Al",
    question: (title: string) => `“${title}” bağımsız ikinci değerlendirme için yalnızca size atanacak.`,
  },
};

export const reviewsPage = {
  seoTitle: "İncelemelerim | İlkOku",
  tabs: "İnceleme görünümü",
  invitation: (inviter: string, title: string) =>
    `${inviter}, “${title}” eserinin ikinci editörü olmanızı istiyor. Kabul ederseniz inceleme hemen başlar.`,
  views: {
    first: {
      tab: "1. Editör",
      title: "1. Editör İncelemelerim",
      text: "Genel Editör Havuzu'ndan aldığınız birinci editör görevlerini, rapor teslimini ve ikinci editöre gönderim sürecini yönetin.",
      next: "Birinci editör raporunuzu yazara gönderin ya da ikinci editör aşamasını başlatın.",
      empty: {
        title: "Aktif birinci editör görevi bulunmuyor",
        text: "Genel Editör Havuzu'ndan uygun bir birinci editör görevini incelemeye alabilirsiniz.",
      },
    },
    second: {
      tab: "2. Editör",
      title: "2. Editör İncelemelerim",
      text: "Belirli olarak atandığınız veya genel havuzdan aldığınız bağımsız ikinci editör görevlerini yönetin.",
      next: "Bağımsız ikinci editör raporunuzu tamamlayıp teslim edin.",
      empty: {
        title: "Aktif ikinci editör görevi bulunmuyor",
        text: "Genel Editör Havuzu'ndaki ikinci editör görevlerinden birini alabilir veya size yapılan atamayı bekleyebilirsiniz.",
      },
    },
    completed: {
      tab: "Tamamlananlar",
      title: "Tamamlanan İncelemeler",
      text: "Birinci veya ikinci editör olarak sonuçlandırdığınız profesyonel incelemeleri ve teslim edilen raporları görüntüleyin.",
      next: "",
      empty: {
        title: "Tamamlanan inceleme bulunmuyor",
        text: "Teslim ettiğiniz profesyonel incelemeler burada listelenecek.",
      },
    },
  },
  status: {
    in_progress: "İnceleme devam ediyor",
    awaiting_second_editor: "2. editör bekleniyor",
    second_in_progress: "2. editör inceliyor",
  },
  awaiting: {
    pool: "Eser ikinci editör için genel havuzda bekliyor. Başka bir yöntem seçebilirsiniz.",
    invited: (email: string) => `${email} adresine davet gönderildi. Yanıt gelmezse başka bir yöntem seçebilirsiniz.`,
  },
  unpublished: "Yazar eseri şu an güncelliyor. Eser yeniden yayımlanınca incelemeyi sürdürebilirsiniz.",
  second: "Bağımsız ikinci editör eseri inceliyor. Rapor teslim edilince sonuç yazara açılacak.",
  actions: {
    continue: "İncelemeye Devam Et",
    report: "Raporu Görüntüle",
    work: "Eseri Aç",
    passport: "Eser Pasaportu",
  },
};

export const reportPage = {
  seoTitle: "İnceleme Raporu | İlkOku",
  own: "Kendi tamamlanan profesyonel incelemeniz",
  second: "Bağımsız değerlendirme tamamlandıktan sonra açıldı",
  secondTitle: (title: string) => `İkinci editör raporu · ${title}`,
  back: "Tamamlananlara Dön",
  backToOpen: "İncelemelerime Dön",
  waiting: "Raporunuz teslim edildi. İkinci editör bitirince iki rapor birlikte yazara açılacak.",
};

/** Raporun değerlendirme alanları; veritabanında anahtarıyla durur. */
export const reviewAreas = {
  genel: "Genel değerlendirme",
  kurgu: "Kurgu",
  dil: "Dil ve anlatım",
  karakter: "Karakter",
  tempo: "Tempo",
  ozgunluk: "Özgünlük",
} as const;

export const reviewPanel = {
  eyebrow: "Yalnızca size görünür",
  top: {
    empty: "Bu eseri inceliyorsunuz. Rapor formu kitabın altında.",
    draft: "Bu eseri inceliyorsunuz. Kaydedilmiş bir taslağınız var.",
    start: "Raporu Yaz",
    resume: "Rapora Devam Et",
  },
  first: {
    title: "Birinci editör incelemesi",
    text: "Raporu doğrudan yazara gönderebilir veya isteğe bağlı olarak ikinci editör incelemesine aktarabilirsiniz.",
    complete: "Raporu Yazara Gönder ve Tamamla",
    question: "Rapor yazara gönderilecek ve inceleme tamamlanacak. Gönderilen rapor sonradan değiştirilemez.",
  },
  second: {
    title: "İkinci editör incelemesi",
    text: "İkinci editör raporu tamamlanana kadar her iki rapor da yazara gösterilmez.",
    complete: "Nihai İncelemeyi Tamamla",
    question: "İki rapor da yazara açılacak ve inceleme tamamlanacak. Teslim edilen rapor sonradan değiştirilemez.",
  },
  fields: {
    area: "Değerlendirme alanı",
    title: "Rapor başlığı",
    titlePlaceholder: "Eserin profesyonel değerlendirmesi",
    content: "Tam editör raporu",
    contentPlaceholder: "Güçlü yönler, gelişim alanları ve somut öneriler…",
    important: "Önemli değerlendirme",
  },
  passport: "Eser Pasaportu",
  save: "Taslak Kaydet",
  saved: "İnceleme taslağı kaydedildi.",
  unsaved: "Yazdıklarınız bu tarayıcıda duruyor, taslak henüz kaydedilmedi.",
  release: "Görevi Bırak",
  releaseQuestion: "Görevi bırakırsanız eser editör havuzuna döner ve taslak raporunuz silinir.",
};

export const secondEditorForm = {
  open: "2. Editöre Gönder",
  change: "Yöntemi Değiştir",
  eyebrow: "İkinci editör aşaması",
  title: "İkinci editörü belirleyin",
  text: (title: string) =>
    `“${title}” eserini genel havuza bırakabilir, belirli bir platform editörüne atayabilir veya dış editöre e-posta daveti gönderebilirsiniz.`,
  reportNote: "Raporunuz teslim edilir ve ikinci inceleme tamamlanana kadar yazara gösterilmez.",
  mode: "Gönderim yöntemi",
  modes: {
    pool: "Genel editör havuzuna bırak",
    specific: "Belirli bir platform editörüne ata",
    external: "Dış editörü e-posta ile davet et",
  },
  editor: "Platform editörü",
  choose: "Editör seçin",
  noEditor: "Atanabilecek başka aktif platform editörü bulunmuyor.",
  email: "Dış editör e-posta adresi",
  emailHint: "Davet yedi gün geçerlidir.",
  cancel: "Vazgeç",
  submit: "Görevi Oluştur",
};

export const recommendForm = {
  open: "Başka editöre öner",
  recipient: "Editör adı veya e-posta",
  placeholder: "Editör adı ya da e-posta adresi",
  submit: "Editöre Öner",
  sent: "Eser editöre önerildi.",
  invited: "Bu adres üye değil; editör olarak katılması için e-postayla davet gönderildi.",
  link: "Tek kullanımlık davet bağlantısı",
};

/** Eserin editör gözünden durumu. İlk inceleme başka editördeyse `others` geçerlidir. */
export const workStates = {
  completed: { label: "Tamamlandı", badge: "İncelendi" },
  second_in_progress: { label: "İkinci editörde", badge: "İkinci editörde" },
  awaiting_second_editor: { label: "İkinci editör bekliyor", badge: "İkinci editör bekliyor" },
  in_progress: { label: "İncelemede", badge: "İncelemede" },
  others: { label: "Başka editörde", badge: "İncelemede" },
  requested: { label: "Editör bekliyor", badge: "Editör bekliyor" },
  not_requested: { label: "İnceleme istenmedi", badge: "İnceleme istenmedi" },
};

export const workTable = {
  columns: ["Eser", "Tür / Yaş", "Bilgi", "Durum", "İşlem"],
  completed: "Editör süreci tamamlandı",
  pool: "Yayında",
  open: "Eseri Aç",
  passport: "Pasaport",
};

export const workCard = {
  open: "Eseri Aç",
  passport: "Eser Pasaportu",
  add: "Favoriye Ekle",
  remove: "Favoriden Çıkar",
  view: "Eseri Aç",
  recommendedBy: (name: string) => `${name} önerdi`,
};

export const publisherRequestsPage = {
  path: "/editor/yayinevi-talepleri",
  seoTitle: "Yayınevi Editör Talepleri | İlkOku",
  title: "Yayınevi Editör Talepleri",
  text: "Yayınevlerinin istediği incelemeler. Görevi ilk alan editör üstlenir.",
  sections: {
    open: {
      title: "Açık Talepler",
      text: "Henüz hiçbir editör tarafından alınmamış yayınevi talepleri.",
      empty: "Açık yayınevi talebi bulunmuyor. Yeni talepler geldiğinde burada listelenecek.",
    },
    active: {
      title: "İncelemede",
      text: "Üzerinize aldığınız ve henüz tamamlamadığınız yayınevi görevleri.",
      empty: "Aktif yayınevi editör göreviniz yok.",
    },
    completed: {
      title: "Tamamlananlar",
      text: "Tamamladığınız yayınevi editör görevleri ve raporları.",
      empty: "Henüz tamamlanmış yayınevi editör göreviniz yok.",
    },
  },
  facts: { publisher: "Yayınevi", date: "Talep", requester: "Talebi açan", note: "Yayınevi notu" },
  compensation: "Ücret hakkı için kayıtlı tamamlanmış görev",
  actions: { work: "Eseri Aç", claim: "Görevi Al", continue: "İncelemeye Devam Et", report: "Raporu Aç" },
  claimQuestion: (title: string) => `“${title}” için yayınevi görevi yalnızca size atanacak ve yayınevi bilgilendirilecek.`,
};

export const publisherReviewPage = {
  seoTitle: "Yayınevi Editör İncelemesi | İlkOku",
  title: "Yayınevi Editör İncelemesi",
  text: (publisher: string, work: string) => `${publisher} tarafından ${work} eseri için oluşturulan editör talebi.`,
  status: { in_progress: "İncelemede", completed: "Tamamlandı" },
  back: "Yayınevi Taleplerine Dön",
  compensation:
    "Bu görev, ileride ödeme sistemi devreye alındığında ücret hakkına uygun tamamlanmış görev olarak kayıtlıdır.",
  fields: { title: "Rapor başlığı", category: "Kategori", content: "Değerlendirme" },
  categoryPlaceholder: "Örn. Genel editoryal değerlendirme",
  defaultCategory: "Genel editoryal değerlendirme",
  note: "Tamamlama sonrasında rapor yayınevine görünür olur. Ödeme sistemi henüz aktif değildir; görev yalnızca gelecekteki ücret hakkı için uygun kayıt olarak saklanır.",
  release: "Görevi Bırak",
  releaseQuestion: "Görevi bırakırsanız talep yeniden editörlere açılır ve taslak raporunuz silinir.",
  save: "Taslağı Kaydet",
  unsaved: "Yazdıklarınız bu tarayıcıda duruyor, taslak henüz kaydedilmedi.",
  saved: "Yayınevi editör inceleme taslağı kaydedildi.",
  complete: "İncelemeyi Tamamla",
  completeQuestion: (title: string) =>
    `“${title}” raporu yayınevine açılacak ve görev tamamlanacak. Teslim edilen rapor sonradan değiştirilemez.`,
};

export const editorNotifications = {
  seoTitle: "Editör Bildirimleri | İlkOku",
  text: "İnceleme ve editör önerilerinizle ilgili güncellemeler.",
};

export const editorProfile = {
  seoTitle: "Editör Profilim | İlkOku",
  title: "Profil",
  text: "Okur ve editör kimliğiniz aynı İlkOku hesabında birlikte çalışır.",
  verified: "Doğrulanmış editör",
  tools: "Profesyonel editör araçları etkin.",
  account: "Hesap ayarlarını aç",
};

/** Dış ikinci editörün davet bağlantısı. */
export const invitationPage = {
  seoTitle: "İkinci Editör Daveti | İlkOku",
  missing: {
    eyebrow: "İkinci editör daveti",
    title: "Davet bulunamadı",
    text: "Bu bağlantı geçersiz veya artık kullanılamıyor.",
    help: "Davet bağlantısını kontrol edin veya daveti gönderen editörden yeni bir bağlantı isteyin.",
    home: "Ana sayfaya dön",
  },
  eyebrow: "Dış ikinci editör daveti",
  text: (inviter: string) => `${inviter}, sizi bağımsız ikinci editör değerlendirmesi için davet etti.`,
  card: {
    eyebrow: "Davet ayrıntıları",
    title: "Bağımsız 2. Editör İncelemesi",
    text: "Birinci editörün raporu ikinci editöre gösterilmez. İki rapor da ikinci inceleme tamamlanana kadar yazara kapalı tutulur.",
    email: (email: string) => `Davet edilen e-posta: ${email}`,
  },
  states: {
    expired: "Bu davetin yedi günlük kullanım süresi dolmuş.",
    finished: "Bu eserin profesyonel editör incelemesi daha önce tamamlanmış.",
    accepted: "Bu dış ikinci editör görevini daha önce kabul ettiniz.",
    pending:
      "Editör kaydınız alındı ve yönetici onayı bekliyor. Onaylandığınızda görevi bu bağlantıdan ya da “2. Editör İncelemelerim” sayfasından kabul edebilirsiniz.",
    notEditor: "Bu görev yalnızca aktif İlkOku editör hesabıyla kabul edilebilir.",
    unavailable: "Bu ikinci editör görevi artık kabul edilebilir durumda değil.",
  },
  otherAccount: (email: string) => `Bu davet başka bir adrese gönderilmiş. Şu anda ${email} hesabıyla giriş yaptınız.`,
  signIn: (email: string) =>
    `Daveti kabul etmek için ${email} adresine ait hesabınızla giriş yapın. İlkOku hesabınız yoksa bu bağlantı üzerinden editör kaydı oluşturabilirsiniz.`,
  login: "Giriş Yap",
  register: "Davetle Kayıt Ol",
  reviews: "2. Editör İncelemelerime Git",
  note: "Görevi kabul ettiğinizde eser 2. Editör İncelemelerim alanınıza eklenecek. Birinci editör raporu size gösterilmeyecek.",
  accept: "Dış İkinci Editör Görevini Kabul Et",
};

export const editorMessages = {
  claimed: "Bu eser başka bir editör tarafından alınmış ya da inceleme için artık uygun değil.",
  adultOnly: "18+ eserlerin incelemesini yalnız 18 yaşını doldurmuş editörler alabilir.",
  draftChanged:
    "Bu rapor başka bir sekmede ya da cihazda değişti. Buraya yazdıklarınızı kopyalayın, sayfayı yenileyin ve yeni taslağın üstünde sürdürün.",
  notYours: "Bu inceleme artık sizde görünmüyor; sayfayı yenileyin.",
  titleLength: "Rapor başlığı 3 ile 160 karakter arasında olmalıdır.",
  categoryLength: "Kategori 2 ile 60 karakter arasında olmalıdır.",
  contentLength: "Rapor 20 ile 10.000 karakter arasında olmalıdır.",
  secondUnavailable: "Bu eser için ikinci editör görevi daha önce alınmış ya da eser bu aşamada değil.",
  editorUnavailable: "Seçtiğiniz editör bu göreve atanamıyor. Eserin yazarı ve birinci editörü ikinci editör olamaz.",
  chooseEditor: "Görevi vereceğiniz platform editörünü seçin.",
  invalidEmail: "Dış editör için geçerli bir e-posta adresi yazın.",
  excludedEmail: "Eserin yazarı veya birinci editör, ikinci editör olarak davet edilemez.",
  invalidInvitation: "Bu davet geçersiz, süresi dolmuş veya görev artık kabul edilebilir durumda değil.",
  workUnavailable: "Eser artık erişilebilir değil.",
  recipientRequired: "Editörün adını ya da e-posta adresini yazın.",
  recipientUnknown: "Kayıtlı editör bulunamadı. Davet için geçerli bir e-posta yazın.",
  recipientNotEditor: "Bu adres İlkOku üyesi ama editör değil. Yalnız editörlere öneri gönderebilirsiniz.",
  recipientAmbiguous: "Bu ada uyan birden çok editör var. Editörün e-posta adresini yazın.",
  selfRecommendation: "Eseri kendinize öneremezsiniz.",
  alreadyRecommended: "Bu eseri aynı editöre daha önce önerdiniz.",
  alreadyInvited: "Bu eser için aynı e-posta adresine daha önce davet oluşturuldu.",
  requestClaimed: "Bu görev başka bir editör tarafından alınmış olabilir.",
  requestNotYours: "Bu yayınevi editör görevi artık düzenlenebilir durumda değil.",
  requestClosed: "Eser artık yayınevi editör incelemesi için uygun değil. Talep kapatıldı ve yayınevine bildirildi.",
};
