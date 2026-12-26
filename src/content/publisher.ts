import type { PublisherInvitationStatus, PublisherMemberRole } from "@/generated/prisma/client";
import type { ListPage } from "@/content/reader";
import type { NavigationItem } from "@/lib/member-navigation";
import type { InterestKind } from "@/lib/publisher/interests";
import type { Permission } from "@/lib/publisher/permissions";
import type { FilterField } from "@/lib/reader/filters";

export const publisherAccount = "Yayınevi hesabı";

export const publisherPaths = {
  desk: "/yayinevi",
  works: "/yayinevi/kesfet/eserler",
  offers: "/yayinevi/teklifler",
  profile: "/yayinevi/bilgiler",
  authors: "/yayinevi/kesfet/yazarlar",
  likes: "/yayinevi/begenilerim",
  favorites: "/yayinevi/favorilerim",
  following: "/yayinevi/takip-ettiklerim",
  shared: "/yayinevi/paylasilanlar",
  requests: "/yayinevi/editor-talepleri",
  submissions: "/yayinevi/basvurular",
  files: "/yayinevi/dosyalar",
  notifications: "/yayinevi/bildirimler",
  team: "/yayinevi/uyeler",
  permissions: "/yayinevi/yetkilerim",
  invitation: "/yayinevi/davet",
} as const;

/** Bir eserin teklif sayfası. */
export const offerPath = (workId: string) => `${publisherPaths.works}/${workId}/teklif`;

/**
 * Yazarların doğrudan başvurusu kapalıdır. Eskiden yapılmış başvurular bitene dek bu görünümler,
 * yalnız içlerinde kayıt varsa menüde ve panelde durur.
 */
export const deskViews = {
  pending: `${publisherPaths.desk}?durum=pending`,
  reviewing: `${publisherPaths.desk}?durum=reviewing`,
  accepted: `${publisherPaths.desk}?durum=accepted`,
};

/** Menü satırları; yalnız sayılan yetkilerden biri olan üyeye görünür. Yetki yazmayan satır herkese açıktır. */
export const publisherNavigation: readonly { title?: string; items: readonly (NavigationItem & { needs?: Permission[] })[] }[] = [
  { items: [{ label: "Panel", href: publisherPaths.desk }] },
  {
    title: "Keşif",
    items: [
      { label: "Eser Keşfet", href: publisherPaths.works, needs: ["discover_works"] },
      { label: "Yazar Keşfet", href: publisherPaths.authors, needs: ["discover_authors"] },
      { label: "Beğendiklerim", href: publisherPaths.likes, needs: ["like_work", "like_author"] },
      { label: "Favorilerim", href: publisherPaths.favorites, needs: ["favorite_work", "favorite_author"] },
      { label: "Takip Ettiklerim", href: publisherPaths.following, needs: ["follow_author"] },
      { label: "Benimle Paylaşılanlar", href: publisherPaths.shared, needs: ["view_shared_items"] },
    ],
  },
  {
    title: "Editoryal",
    items: [
      { label: "Editör Talepleri", href: publisherPaths.requests, needs: ["request_editor_review", "view_editor_requests"] },
    ],
  },
  {
    title: "Teklifler",
    items: [
      { label: "Gönderilen Teklifler", href: publisherPaths.offers, needs: ["view_submission"] },
      { label: "Kabul Edilenler", href: deskViews.accepted, needs: ["view_submission"] },
      { label: "Yeni Başvurular", href: deskViews.pending, needs: ["view_submission"] },
      { label: "İncelenen Başvurular", href: deskViews.reviewing, needs: ["view_submission"] },
    ],
  },
  {
    title: "Operasyon",
    items: [
      { label: "Dosya Merkezi", href: publisherPaths.files, needs: ["view_files"] },
      { label: "Sözleşme Yönetimi", href: "/sozlesmelerim" },
      { label: "Bildirimler", href: publisherPaths.notifications },
      { label: "Yayınevi Bilgileri", href: publisherPaths.profile, needs: ["manage_members"] },
      { label: "Ekip ve Yetkiler", href: publisherPaths.team },
      { label: "Yetkilerim", href: publisherPaths.permissions },
    ],
  },
  { title: "Hesap", items: [{ label: "Profilim", href: "/hesabim" }] },
];

/** Başka rolde olup bir yayınevi ekibinde de çalışan üyenin menüsündeki geçiş. */
export const publisherLink: NavigationItem = {
  group: "Yayınevi",
  label: "Yayınevi çalışma alanı",
  href: publisherPaths.desk,
};

export const roleLabels: Record<PublisherMemberRole, string> = {
  owner: "Yayınevi sahibi",
  manager: "Yönetici",
  submissions_manager: "Editoryal yönetici",
  editorial: "Editoryal kullanıcı",
  contract_manager: "Sözleşme yetkilisi",
  reviewer: "Değerlendirici",
  viewer: "Salt okunur kullanıcı",
};

/** Rolün altında yazan açıklama; davet edenin rolü denemeden seçebilmesi için. */
export const roleHints: Record<PublisherMemberRole, string> = {
  owner: "Bütün işlemler açıktır.",
  manager: "Teklif gönderir, süreçleri ve ekibi yönetir. Sözleşme, yayın planı ve kişisel yetkiler sahibindedir.",
  submissions_manager: "Eser keşfeder, teklif gönderir ve süreçleri yürütür. Ekibi yönetmez.",
  editorial: "Kendisiyle paylaşılan eserlerin pasaportunu, içeriğini ve dosyalarını görür. Teklif gönderemez.",
  contract_manager: "Kabul edilen teklifleri görür, sözleşmenin durumunu izler ve yayın planını yönetir. Teklif gönderemez.",
  reviewer: "Yalnız kendisiyle paylaşılan eserleri görür. Pasaport ve dosya için aşağıdan yetki verin.",
  viewer: "Yalnız kendisiyle paylaşılan kayıtları görür; başka işlem yapmaz.",
};

export const permissionLabels: Record<Permission, string> = {
  view_submission: "Eser başvurularını görüntüleme",
  decide_submission: "Başvuru kararını yönetme",
  add_internal_note: "Ekip içi değerlendirme notu ekleme",
  manage_contract: "Sözleşme işlemlerini yönetme",
  manage_publication_plan: "Yayın planını yönetme",
  discover_works: "Eser keşfetme",
  discover_authors: "Yazar keşfetme",
  like_work: "Eser beğenme",
  like_author: "Yazar beğenme",
  favorite_work: "Eseri favoriye alma",
  favorite_author: "Yazarı favoriye alma",
  follow_author: "Yazarı takip etme",
  share_internal: "Eser veya yazarı ekip içinde paylaşma",
  share_email: "Eser veya yazarı e-postayla paylaşma",
  view_shared_items: "Kendisiyle paylaşılan kayıtları görme",
  request_editor_review: "Tamamlanmış eser için İlkOku editör incelemesi isteme",
  view_editor_requests: "Yayınevinin İlkOku editör taleplerini ve raporlarını görme",
  view_authorized_passport: "Yetki verilen Eser Pasaportu'nu görme",
  view_authorized_content: "Yetki verilen özel veya tam içeriği görme",
  view_files: "Dosya merkezini görme",
  download_files: "İzin verilen dosyaları indirme",
  manage_members: "Ekip üyelerini ve davetleri yönetme",
  manage_permissions: "Kişisel yetkileri ve yetki taleplerini yönetme",
};

export const publisherMessages = {
  noMembership: "Aktif yayınevi üyeliğiniz bulunamadı.",
  forbidden: "Bu işlem için yayınevinde yetkiniz bulunmuyor.",
  workNotFound: "Bu eser artık herkese açık değil.",
  authorNotFound: "Bu yazarın herkese açık eseri bulunmuyor.",
};

export const deskPage = {
  seoTitle: "Yayınevi Çalışma Alanı | İlkOku",
  eyebrow: "Yayınevi çalışma alanı",
  text: (role: string) => `${role} hesabıyla giriş yaptınız.`,
  links: [
    { label: "Eser keşfet", href: publisherPaths.works, needs: "discover_works" as Permission },
    { label: "Benimle paylaşılanlar", href: publisherPaths.shared, needs: "view_shared_items" as Permission },
    { label: "Dosya merkezi", href: publisherPaths.files, needs: "view_files" as Permission },
    { label: "Ekip ve yetkiler", href: publisherPaths.team },
    { label: "Yetkilerim", href: publisherPaths.permissions },
  ],
  missing: {
    title: "Yayınevi bağlantısı bulunamadı",
    text: "Hesabınız onaylandı ancak henüz bir yayınevi kaydıyla eşleştirilmemiş.",
  },
  closed: {
    title: "Yayıneviniz şu anda kapalı",
    text: "Yayınevi kaydı İlkOku yönetimi tarafından kapatıldı. Kayıtlarınız duruyor; bilgi almak için destek@ilkoku.com adresine yazın.",
  },
  /** Süreçleri görmeyen ekip üyesinin paneli. */
  guest: {
    title: "Ekibe hoş geldiniz",
    text: "Yayıneviniz sizinle eser paylaştığında haber verilir; paylaşılanlar menüdeki kendi sayfasında durur. Yapabilecekleriniz Yetkilerim sayfasında yazar.",
  },
  stats: {
    offered: { label: "Yanıt bekleyen teklif", href: publisherPaths.offers },
    accepted: { label: "Kabul edilen", href: deskViews.accepted },
    withoutContract: { label: "Sözleşme bekleyen", href: `${deskViews.accepted}&sozlesme=none` },
    planned: { label: "Yayın planı olan", href: `${publisherPaths.desk}?plan=exists` },
    pending: { label: "Yeni başvuru", href: deskViews.pending },
    reviewing: { label: "İncelenen başvuru", href: deskViews.reviewing },
  },
  pool: {
    eyebrow: "Süreçler",
    title: "Yürüyen eserler",
    open: "Süreci aç",
    empty: "Eşleşen süreç yok",
    emptyText: "Süzgeçleri temizleyip yeniden bakın.",
    first: {
      title: "Henüz yürüyen bir süreç yok",
      text: "Yazar teklifinizi kabul ettiğinde eser buraya gelir; sözleşme, yayın planı ve dosyalar bu süreçte tutulur.",
    },
    none: "Yok",
    /** Kabul edilen teklifin sözleşmesini Hukuk Yönetimi hazırlar. */
    preparing: "Hazırlanıyor",
    noGenre: "Tür belirtilmedi",
    facts: {
      status: "Durum",
      review: "Editör",
      sale: "Satış modeli",
      contract: "Sözleşme",
      plan: "Yayın planı",
      submitted: "Gönderim",
      updated: "Güncelleme",
    },
  },
  offers: {
    eyebrow: "Yayın teklifleri",
    title: "Gönderdiğiniz teklifler",
    seoTitle: "Gönderilen Teklifler | İlkOku",
    text: "Beğendiğiniz esere Eser Keşfet’ten “Teklif Ver” diyerek teklif gönderirsiniz. Yazar kabul ederse eser süreçlerinize geçer.",
    empty: "Henüz teklif göndermediniz. Eser Keşfet’te beğendiğiniz esere teklif verebilirsiniz.",
    open: "Teklifi aç",
    all: "Bütün teklifler",
    discover: "Teklif verecek eser bul",
  },
  activity: {
    eyebrow: "Süreç hareketleri",
    title: "Son aktiviteler",
    empty: "Henüz bir hareket yok.",
    system: "Sistem",
  },
  filters: {
    submit: "Filtrele",
    clear: "Temizle",
    all: "Tümü",
    search: "Eser veya yazar",
    placeholder: "Başlık ya da yazar adı",
    genre: "Tür",
    from: "Başlangıç",
    to: "Bitiş",
  },
};

export const submissionStatus = {
  pending: "Yeni başvuru",
  reviewing: "İnceleniyor",
  accepted: "Kabul edildi",
  rejected: "Reddedildi",
  withdrawn: "Geri çekildi",
};

export const contractStatus = {
  draft: "Taslak",
  sent: "Yazara gönderildi",
  accepted: "Kabul edildi",
  rejected: "Reddedildi",
};

export const submissionPage = {
  seoTitle: "Yayın Süreci | İlkOku",
  offerFrom: (author: string, isAnswered: boolean) =>
    isAnswered ? `${author} teklifinize yanıt verdi.` : `Teklifiniz ${author} adlı yazara gönderildi.`,
  emailLater: "Teklif kabul edilince görünür",
  offerSent: "Teklifiniz yazara gönderildi. Yazar yanıtlayınca bildirim ve e-posta alırsınız.",
  sentBy: (author: string) => `${author} tarafından gönderildi.`,
  back: "Panele dön",
  openWork: "Eser sayfasını aç",
  passport: "Eser Pasaportu",
  work: { eyebrow: "Eser özeti", noDescription: "Yazar bu eser için henüz açıklama eklememiş.",
    facts: { genre: "Tür", chapters: "Bölüm", review: "Editör süreci" } },
  letter: {
    author_submission: { eyebrow: "Başvuru mektubu", title: "Yazarın mesajı" },
    publisher_offer: { eyebrow: "Yayın teklifi", title: "Yayınevinizin teklif mesajı" },
  },
  reports: {
    eyebrow: "Editör değerlendirmeleri",
    title: "Profesyonel raporlar",
    editor: "Editör",
    empty: "Bu eser için tamamlanmış profesyonel editör raporu bulunmuyor.",
  },
  files: { eyebrow: "Başvuru belgeleri", title: "Dosyalar", empty: "Bu başvuruya eklenmiş dosya bulunmuyor." },
  operation: {
    eyebrow: "Yayın operasyonu",
    title: "Sözleşme ve yayın planı",
    text: "Sözleşme koşullarını İlkOku Hukuk Yönetimi hazırlayıp yazara gönderir; burada koşulları, yazarın yanıtını ve yayın planını izlersiniz.",
    contract: "Yayın sözleşmesi",
    version: (number: number) => `Sürüm ${number}`,
    noContract: "Hazırlanıyor",
    terms: { royalty: "Telif oranı", advance: "Avans", months: "Hak süresi", territory: "Hak alanı", notes: "Ek koşullar" },
    noAdvance: "Yok",
    contractText:
      "Anlaşmanız İlkOku Hukuk Yönetimi'ne iletildi. Koşullar yazara gönderilince burada görünür. İmzalı metni menüdeki Dosya Merkezi’nden bu sürece ekleyebilirsiniz.",
  },
  plan: {
    title: "Yayın planı",
    exists: "Plan kayıtlı",
    missing: "Henüz oluşturulmadı",
    fields: {
      status: "Aşama",
      date: "Hedef yayın tarihi",
      isbn: "ISBN",
      printRun: "Baskı adedi",
      cover: "Kapak",
      layout: "Mizanpaj",
      notes: "Plan notları",
    },
    submit: "Yayın planını kaydet",
    saved: "Yayın planı kaydedildi. Değişiklik varsa yazara bildirildi.",
    changed: "Plan siz bu sayfadayken değişti; yazdıklarınız kaydedilmedi. Sayfayı yenileyip güncel planın üstünde değiştirin.",
    created: "Yayın planı oluşturuldu",
    updated: "Yayın planı değiştirildi",
    invalid: "Yayın planı bilgileri geçersiz.",
    invalidIsbn: "ISBN geçersiz. 978 ya da 979 ile başlayan 13 haneli numarayı girin ya da alanı boş bırakın.",
    pastDate: "Hedef yayın tarihi geçmişte olamaz. Kitap çıktıysa aşamayı “Yayımlandı” seçin.",
    invalidPrintRun: "Baskı adedi pozitif tam sayı olmalı.",
    unavailable: "Yayın planı yalnızca kabul edilmiş ve yayınevinize ait aktif başvuruda yönetilebilir.",
  },
  timeline: {
    eyebrow: "Süreç geçmişi",
    title: "Zaman çizelgesi",
    actor: "İşlemi yapan",
    sent: "Eser yayınevine gönderildi",
    types: {
      submitted: "Başvuru",
      review_started: "İnceleme",
      decision_changed: "Karar",
      internal_note: "Ekip içi",
      contract_requested: "Sözleşme",
    },
  },
  facts: { eyebrow: "Başvuru bilgileri", author: "Yazar", email: "E-posta", submitted: "Gönderim", updated: "Son güncelleme" },
  note: {
    eyebrow: "Ekip içi not",
    title: "Özel değerlendirme",
    label: "Yalnızca yayınevi ekibinin göreceği not",
    placeholder: "Kurul görüşü, ticari değerlendirme veya takip notu...",
    submit: "İç not ekle",
    saved: "İç not geçmişe eklendi.",
    invalid: "İç not 3 ile 3000 karakter arasında olmalı.",
  },
  decision: {
    eyebrow: "Yayınevi kararı",
    title: "Başvuruyu değerlendir",
    label: "Karar notu",
    placeholder: "Editör raporları ve yayınevi kararının gerekçesi...",
    actions: { reviewing: "İncelemeye al", accepted: "Kabul et", rejected: "Reddet" },
    saved: "Başvuru kararı güncellendi ve geçmişe kaydedildi.",
    noteNeeded: "Kabul veya red kararında en az 10 karakterlik karar notu yazın.",
    noteTooLong: "Karar notu 10.000 karakteri geçemez.",
    final: "Bu başvuru nihai karara bağlandı. Kabul veya red kararı yeniden açılamaz.",
    unavailable: "Başvuru bulunamadı, geri çekildi veya artık bu yayınevine açık değil.",
    question: {
      accepted: "Bu başvuruyu kabul ediyorsunuz. Karar yazara bildirilir ve yeniden açılamaz.",
      rejected: "Bu başvuruyu reddediyorsunuz. Karar yazara bildirilir ve yeniden açılamaz.",
    },
  },
  authorDecides: {
    eyebrow: "Yazarın kararı",
    states: {
      pending: "Yazarın yanıtı bekleniyor. Yanıt gelene kadar teklifi geri çekebilirsiniz.",
      reviewing: "Süreç devam ediyor.",
      accepted: "Yazar teklifinizi kabul etti. Sözleşme ve yayın planı adımlarıyla devam edebilirsiniz.",
      rejected: "Yazar teklifinizi kabul etmedi.",
      withdrawn: "Bu teklifi geri çektiniz.",
    },
    again: "Yeni teklif ver",
  },
  readOnly: {
    eyebrow: "Salt okunur erişim",
    text: "Bu başvuruyu görüntüleyebilirsiniz; karar veya iç not işlemi rolünüze açık değil.",
  },
};

export const filesPage = {
  seoTitle: "Dosya Merkezi | İlkOku",
  title: "Dosya Merkezi",
  text: "Yayınevinize ait süreçlerin sözleşme, yayın planı ve eser dosyaları. Dosyaları yalnız yayınevi ekibiniz görür.",
  upload: {
    title: "Dosya yükle",
    submission: "Süreç",
    choose: "Seçin",
    category: "Belge türü",
    file: "Dosya",
    hint: "PDF, Word (docx), EPUB, JPG ya da PNG; en fazla 8 MB.",
    submit: "Dosyayı yükle",
    saved: "Dosya yüklendi.",
    noTarget: "Dosya, incelemeye aldığınız ya da anlaştığınız bir sürece eklenir. Şu anda böyle bir süreç yok.",
    errors: {
      missing: "Bir dosya seçin.",
      size: "Dosya en fazla 8 MB olabilir.",
      type: "Bu dosya kabul edilmiyor. PDF, Word (docx), EPUB, JPG ya da PNG yükleyin.",
      category: "Bir belge türü seçin.",
      submission: "Seçilen süreç artık açık değil.",
      count: (limit: number) => `Bir süreçte en fazla ${limit} dosya durabilir.`,
    },
  },
  remove: {
    label: "Kaldır",
    question: "Dosya ekibinizin listesinden kaldırılacak. Devam edilsin mi?",
    forbidden: "Bu dosyayı yalnız yükleyen ya da bu belge türünü yöneten üye kaldırabilir.",
  },
  download: "Güvenli indir",
  noDownload: "Dosyayı görüntüleme yetkiniz var; indirme yetkiniz bulunmuyor.",
  problems: {
    signedOut: "Dosyayı indirmek için giriş yapın.",
    missing: "Dosya bulunamadı.",
    invalid: "Dosyanın adresi geçersiz olduğu için indirilemiyor.",
  },
  categories: {
    work_file: "Eser dosyası",
    author_attachment: "Yazar eki",
    editor_report: "Editör raporu",
    contract: "Sözleşme",
    publication_plan: "Yayın planı belgesi",
  },
  empty: {
    title: "Henüz dosya yok",
    text: "Süreçlere eklenen eser, rapor, sözleşme ve yayın planı belgeleri burada listelenecek.",
  },
};

export const teamPage = {
  seoTitle: "Ekip ve Yetkiler | İlkOku",
  title: "Ekip ve yetkiler",
  count: (permissions: number) => `${permissions} yetki`,
  text: "Yayınevi içindeki erişimleri görev alanına göre yönetin.",
  invite: {
    eyebrow: "Ekip yönetimi",
    title: "Yeni ekip üyesi davet et",
    text: "E-posta adresini ve görev alanını seçin. Davet yedi gün boyunca geçerlidir.",
    email: "E-posta adresi",
    placeholder: "ekip@yayinevi.com",
    submit: "Davet oluştur",
    sent: "Davet oluşturuldu ve e-posta adresine gönderildi.",
    notSent: "Davet oluşturuldu ancak e-posta gönderilemedi. Aşağıdaki bağlantıyı kendiniz iletebilirsiniz.",
    link: "Davet bağlantısı",
    invalidEmail: "Geçerli bir e-posta adresi girin.",
    alreadyMember: "Bu e-posta adresi zaten yayınevi ekibinde.",
    formerMember: "Bu kişi ekipten çıkarılmış. Yeniden davet etmeye gerek yok; ekip listesinden geri alabilirsiniz.",
    alreadyPending: "Bu e-posta adresi için bekleyen bir davet zaten var.",
  },
  fields: {
    role: "Ekip rolü",
    status: "Durum",
    active: "Aktif",
    passive: "Ekipten çıkarıldı",
    legend: "Çalışma alanı yetkileri",
    notYours: "Sizde olmayan yetki",
    text: "Bu üyeye verilecek işlemleri kategori bazında seçin. Başvuru ve sözleşme yetkileri rol kurallarıyla korunur.",
    invalid: "Rol veya yetki bilgisi geçersiz. En az bir çalışma yetkisi seçin.",
  },
  members: {
    title: "Mevcut ekip üyeleri",
    text: "Üyelerin rollerini ve erişim durumlarını yönetin.",
    granted: "Tanımlı yetkiler",
    edit: "Rol ve yetkileri düzenle",
    save: "Kaydet",
    saved: "Üye yetkisi güncellendi ve üyeye bildirildi.",
    remove: "Ekipten Çıkar",
    removeQuestion: (name: string) =>
      `${name} yayınevi alanına giremeyecek. Yaptığı işler ve notları durur; dilerseniz sonra geri alabilirsiniz.`,
    restore: "Ekibe Geri Al",
    elsewhere: "Bu kişi şu anda başka bir yayınevinin ekibinde.",
    news: {
      updated: { title: "Ekipteki yetkileriniz değişti", message: (publisher: string, role: string) => `${publisher} ekibindeki rolünüz: ${role}. Yeni yetkilerinizi Yetkilerim sayfasında görebilirsiniz.` },
      removed: { title: "Yayınevi ekibinden çıkarıldınız", message: (publisher: string) => `${publisher} ekibindeki erişiminiz kapatıldı.` },
      restored: { title: "Yayınevi ekibine geri alındınız", message: (publisher: string, role: string) => `${publisher} ekibinde yeniden çalışabilirsiniz. Rolünüz: ${role}.` },
    },
    forbidden: "Bu üyeyi değiştirme yetkiniz yok.",
    owner: { title: "Sahip hesabı korunuyor", text: "Sahip rolü ve üyelik durumu bu ekrandan değiştirilemez." },
    self: { title: "Kendi hesabınız", text: "Kendi rolünüzü ve yetkilerinizi bu ekrandan değiştiremezsiniz." },
    readOnly: { title: "Salt okunur görünüm", text: "Bu hesabın rol ve yetkilerini değiştirme izniniz yok." },
  },
  invitations: {
    title: "Ekip davetleri",
    text: "Gönderilen davetleri ve güncel durumlarını takip edin.",
    empty: "Henüz ekip daveti oluşturulmadı.",
    status: {
      pending: "Bekliyor",
      accepted: "Kabul edildi",
      declined: "Reddedildi",
      cancelled: "İptal edildi",
      expired: "Süresi doldu",
    } satisfies Record<PublisherInvitationStatus, string>,
    facts: { by: "Davet eden", created: "Oluşturulma", expires: "Son geçerlilik", acceptedBy: "Kabul eden" },
    cancel: "Daveti iptal et",
    question: "Bu daveti iptal ederseniz gönderilen bağlantı çalışmaz.",
    notPending: "Davet artık bekleyen durumda değil.",
  },
};

export const invitationPage = {
  seoTitle: "Yayınevi Ekip Daveti | İlkOku",
  eyebrow: "Yayınevi ekip daveti",
  text: (inviter: string) => `${inviter} sizi yayınevinin çalışma alanına davet etti.`,
  card: {
    eyebrow: "Davet ayrıntıları",
    email: (email: string) => `Davet edilen e-posta: ${email}`,
    permissions: "Bu çalışma alanındaki yetkileriniz",
  },
  accept: "Daveti kabul et",
  signIn: "Daveti kabul etmek için davetin gönderildiği e-posta adresine ait hesabınızla giriş yapın.",
  login: "Giriş yap",
  register: "Hesap oluştur",
  otherAccount: (invited: string, current: string) =>
    `Bu davet ${invited} adresine gönderilmiş. Şu anda ${current} hesabıyla giriş yaptınız. Doğru hesapla giriş yapabilmek için mevcut oturumdan çıkmanız gerekir.`,
  states: {
    accepted: "Bu davet daha önce kabul edildi.",
    declined: "Bu davet reddedildi.",
    cancelled: "Bu davet yayınevi yöneticisi tarafından iptal edildi.",
    expired: "Bu davetin süresi doldu. Yayınevi yöneticisinden yeni bir davet isteyin.",
  },
  workspace: "Çalışma alanına git",
  missing: {
    title: "Davet bulunamadı",
    text: "Bu bağlantı geçersiz veya artık kullanılamıyor.",
    help: "Davet bağlantısını kontrol edin veya yayınevi yöneticisinden yeni bir davet isteyin.",
    home: "Ana sayfaya dön",
  },
  unavailable: "Davet geçersiz, süresi dolmuş veya daha önce kullanılmış.",
  otherMembership: "Hesabınız başka bir yayınevinin ekibinde aktif. Bir hesap aynı anda tek yayınevinde çalışabilir.",
};

export const permissionsPage = {
  seoTitle: "Yetkilerim | İlkOku",
  title: "Yetkilerim",
  text: (role: string) => `${role} hesabınızın erişimlerini inceleyin ve eksik yetki için yöneticinize talep gönderin.`,
  ownerText: "Bütün yetkiler sizde. Ekibinizden gelen yetki taleplerini de bu sayfada karara bağlarsınız.",
  count: "aktif yetki",
  limit: {
    title: "Yetki sınırı",
    text: "Talepler yalnızca yayınevi içi görev yetkileri içindir. Başvuru, sözleşme ve yayın planı yetkileri role bağlıdır ve bu ekrandan talep edilemez.",
  },
  current: { eyebrow: "Mevcut erişim", title: "Size tanımlanan yetkiler", badge: "Aktif" },
  missing: {
    eyebrow: "Eksik erişim",
    title: "Talep edilebilir yetkiler",
    badge: "Tanımlı değil",
    waiting: "Talep bekliyor",
    waitingText: "Yayınevi yöneticisinin kararı bekleniyor.",
    note: "Talep açıklaması",
    placeholder: "Bu yetkiye neden ihtiyaç duyduğunuzu kısaca yazın.",
    submit: "Talep et",
    empty: "Talep edebileceğiniz eksik bir çalışma yetkisi bulunmuyor.",
  },
  incoming: {
    eyebrow: "Yönetici alanı",
    title: "Bekleyen ekip talepleri",
    note: "Karar notu",
    placeholder: "Üyeye iletilecek kısa açıklama (isteğe bağlı).",
    approve: "Onayla",
    reject: "Reddet",
    empty: "Karar bekleyen ekip talebi bulunmuyor.",
  },
  history: {
    eyebrow: "Geçmiş",
    title: "Yetki talepleriniz",
    empty: "Henüz yetki talebiniz bulunmuyor.",
    note: "Karar notu",
    by: (name: string, date: string) => `${name} tarafından ${date}`,
    status: { pending: "Bekliyor", approved: "Onaylandı", rejected: "Reddedildi", cancelled: "İptal edildi" },
  },
  messages: {
    requested: "Yetki talebiniz yayınevi yöneticisine iletildi.",
    approved: "Yetki talebi onaylandı.",
    rejected: "Yetki talebi reddedildi.",
    noteTooLong: "Açıklama en fazla 500 karakter olabilir.",
    granted: "Bu yetki hesabınızda zaten bulunuyor.",
    pending: "Bu yetki için bekleyen bir talebiniz zaten var.",
    invalid: "Bu yetki talep edilebilir yetkiler arasında değil.",
    notFound: "Bekleyen talep bulunamadı veya daha önce sonuçlandırıldı.",
    self: "Kendi yetki talebinizi sonuçlandıramazsınız.",
    inactive: "Talep sahibinin yayınevi üyeliği aktif değil.",
  },
};

export const requestsPage = {
  seoTitle: "Editör Talepleri | İlkOku",
  title: "Editör Talepleri",
  text: "Tamamlanmış eserler için İlkOku editörlerinden istediğiniz incelemeler ve gelen raporlar.",
  status: { waiting: "Editör bekleniyor", in_progress: "İncelemede", completed: "Tamamlandı", cancelled: "İptal edildi" },
  facts: { by: "Talebi açan", created: "Talep", editor: "Editör", note: "Talep notu" },
  openWork: "Eser sayfası",
  cancel: "Talebi iptal et",
  cancelQuestion: "Bu talebi iptal ederseniz editör havuzundan kalkar.",
  notCancellable: "Talep bir editör tarafından alındığı veya kapandığı için iptal edilemedi.",
  restricted: "Yayınevinizin taleplerini ve raporlarını görme yetkiniz bulunmuyor. Eser Keşfet sayfasından talep açabilirsiniz.",
  empty: {
    title: "Henüz editör talebi bulunmuyor",
    text: "Eser Keşfet alanından tamamlanmış bir eser için İlkOku editörü incelemesi isteyebilirsiniz.",
  },
  form: {
    title: "Editör incelemesi iste",
    label: "Editöre talep notu",
    placeholder: "Yayıneviniz açısından editörün özellikle değerlendirmesini istediğiniz noktaları yazın.",
    text: "Talebi ilk alan İlkOku editörü üstlenir; rapor yalnız yayınevinize gösterilir.",
    submit: "Talebi oluştur",
    saved: "Editör inceleme talebi oluşturuldu.",
    invalid: "Talep notu 10 ile 1000 karakter arasında olmalı.",
    active: "Aktif editör talebi var",
    unfinished: "Eser tamamlandığında talep açılabilir",
    ineligible: "Bu eser editör incelemesine uygun değil: yayımlanmamış bölümü var ya da eser yayında değil.",
  },
};

export const sharing = {
  open: "Paylaş",
  title: (name: string) => `Paylaş: ${name}`,
  team: {
    title: "Ekip içi paylaşım",
    text: "Yalnızca aynı yayınevindeki yetkili üyelere görünür.",
    legend: "Paylaşılacak ekip üyeleri",
    empty: "Paylaşımları görme yetkisi bulunan başka aktif ekip üyesi yok.",
    placeholder: "Bu kaydın neden incelenmesi gerektiğini yazın.",
    submit: "Ekip içinde paylaş",
    saved: "Kayıt seçilen ekip üyeleriyle paylaşıldı.",
  },
  email: {
    title: "E-postayla paylaşım",
    text: "Yalnızca herkese açık eser veya yazar bağlantısı gönderilir.",
    label: "Alıcı e-posta adresi",
    placeholder: "inceleme@yayinevi.com",
    notePlaceholder: "Alıcının bu kaydı neden incelemesi gerektiğini yazın.",
    submit: "E-postayla paylaş",
    saved: "Paylaşım e-postası gönderildi.",
    failed: "Paylaşım kaydedildi ancak e-posta gönderilemedi. Bir süre sonra yeniden deneyin.",
  },
  note: "Paylaşım notu (zorunlu)",
  close: "Kapat",
  errors: {
    note: "Paylaşım notu 3–1000 karakter arasında olmalıdır.",
    recipients: "En az bir yetkili ekip üyesi seçin. Seçilen üyelerin paylaşımları görme yetkisi olmalıdır.",
    email: "Geçerli bir alıcı e-posta adresi girin.",
    adult: "18+ eser paylaşımı, alıcının yaş ve açık içerik onayı ayrıca doğrulanana kadar kullanılamaz.",
    tooMany: "Dış e-posta paylaşımı 10 dakikada en fazla 12 kez yapılabilir. Biraz sonra yeniden deneyin.",
    sameRecipient: "Bu adrese son 5 dakika içinde zaten paylaşım yapıldı. Kısa süre sonra yeniden deneyin.",
  },
};

export const sharedPage = {
  seoTitle: "Benimle Paylaşılanlar | İlkOku",
  title: "Benimle Paylaşılanlar",
  text: "Ekip arkadaşlarınızın incelemeniz için gönderdiği eserler ve yazarlar.",
  filterTitle: "Paylaşılan kayıtları daraltın",
  filterHint: "Tüm ekip paylaşımlarınızı görüyorsunuz.",
  placeholder: "Eser, yazar, paylaşan kişi veya not",
  kinds: { work: "Eser", author: "Yazar" },
  noun: "paylaşım",
  fields: { search: "Arama", kind: "Kayıt türü", read: "Okunma durumu", all: "Tümü" },
  eyebrow: "Filtre masası",
  submit: "Filtrele",
  unread: "Yalnız okunmamışlar",
  openWork: "Eser sayfası",
  openAuthor: "Yazarı incele",
  read: "Okundu",
  markRead: "Okundu işaretle",
  empty: {
    title: "Eşleşen paylaşım bulunmuyor",
    text: "Filtreleri değiştirin; ekip üyeleri bir eser veya yazarı sizinle paylaştığında burada görünür.",
  },
};

export const offerPanel = {
  eyebrow: "Yayın teklifi",
  title: (work: string) => `“${work}” için yazara teklif gönder`,
  states: {
    pending: "Teklifiniz yazarın yanıtını bekliyor",
    reviewing: "Süreç devam ediyor",
    accepted: "Yazar teklifinizi kabul etti",
    rejected: "Yazar teklifinizi reddetti",
    withdrawn: "Teklifinizi geri çektiniz",
  },
  badges: {
    pending: "Yanıt bekleniyor",
    reviewing: "Süreçte",
    accepted: "Kabul edildi",
    rejected: "Reddedildi",
    withdrawn: "Geri çekildi",
  },
  label: "Teklif mesajı",
  placeholder: "Eserle neden ilgilendiğinizi ve önerdiğiniz yayın sürecini kısaca anlatın.",
  page: { seoTitle: "Teklif Ver | İlkOku", title: "Teklif Ver", back: "Eser keşfine dön", open: "Eseri aç" },
  hint: "Yazar teklifi kabul ederse sözleşme ve yayın planı adımları açılır. Kabul etmeden önce yazarın iletişim bilgileri paylaşılmaz.",
  submit: "Teklif Gönder",
  sent: "Teklifiniz yazara gönderildi.",
  withdraw: "Teklifi Geri Çek",
  withdrawQuestion: "Teklifi geri çekerseniz yazar artık yanıt veremez. Daha sonra yeni bir teklif gönderebilirsiniz.",
  process: "Teklifi aç",
  invalid: "Teklif mesajı 20–4000 karakter olmalı.",
  alreadyOpen: "Bu eser için yayınevinizin açık bir teklifi veya süreci zaten var.",
  workNotFound: "Bu esere teklif gönderilemiyor: eser yayında değil ya da yazarı aktif değil.",
  notPending: "Teklif artık beklemede değil; yazar yanıt vermiş olabilir.",
};

export const passportPage = {
  name: "Eser Pasaportu",
  seoTitle: "Eser Pasaportu | İlkOku",
  title: "Eser Pasaportu erişimi doğrulandı",
  withContent:
    "Eser Pasaportu ile özel/tam içerik yetkileri ayrı ayrı aktiftir. Bu sayfa yalnızca pasaport kayıtlarını gösterir.",
  passportOnly: "Bu erişim yalnızca Eser Pasaportu kayıtlarını kapsar; özel veya tam eser metnine erişim vermez.",
  source: "Erişim kaynağı",
  sources: { discovery: "Genel eser keşfi", shared: "Ekip içinde paylaşılan kayıt", submission: "Yayınevinizin bu eserdeki süreci" },
  back: { discovery: "Eser keşfine dön", shared: "Paylaşılanlara dön", submission: "Sürece dön" },
};

export const interestLabels: Record<InterestKind, { add: string; remove: string; permission: Permission }> = {
  "work-like": { add: "Beğen", remove: "Beğenmekten vazgeç", permission: "like_work" },
  "work-favorite": { add: "Favorile", remove: "Favoriden çıkar", permission: "favorite_work" },
  "author-like": { add: "Beğen", remove: "Beğenmekten vazgeç", permission: "like_author" },
  "author-favorite": { add: "Favorile", remove: "Favoriden çıkar", permission: "favorite_author" },
  "author-follow": { add: "Takip Et", remove: "Takipten çık", permission: "follow_author" },
};

const workFields: FilterField[] = ["search", "genre", "rating", "language", "review"];
const collectionFields: FilterField[] = ["search", "genre", "rating", "review"];
const authorFields: FilterField[] = ["search", "genre", "rating", "city"];
const discoverSorts = [
  { value: "newest", label: "En yeni yayımlanan" },
  { value: "updated", label: "Son güncellenen" },
];
const authorSorts = [
  { value: "recent", label: "Son eser yayımlayan" },
  { value: "most_works", label: "En çok eşleşen eser" },
  { value: "az", label: "A–Z" },
];
/** Beğeni, favori ve takip listelerinde son eklenen baştadır. */
const collectionSorts = [{ value: "saved", label: "Son eklenen" }];

const placeholders = { work: "Eser, yazar veya rumuz ara", author: "Yazar adı, rumuz veya eser ara" };

export const discoverLinks: { label: string; href: string; needs: Permission[] }[] = [
  { label: "Eserler", href: publisherPaths.works, needs: ["discover_works"] },
  { label: "Yazarlar", href: publisherPaths.authors, needs: ["discover_authors"] },
  { label: "Beğendiklerim", href: publisherPaths.likes, needs: ["like_work", "like_author"] },
  { label: "Favoriler", href: publisherPaths.favorites, needs: ["favorite_work", "favorite_author"] },
];

const noWork = { title: "Eşleşen eser bulunamadı", text: "Arama veya filtreleri değiştirerek yeniden deneyin." };
const noAuthor = { title: "Eşleşen yazar bulunamadı", text: "Arama veya filtreleri değiştirerek yeniden deneyin." };

export const worksPage: ListPage = {
  path: publisherPaths.works,
  sorts: discoverSorts,
  fields: workFields,
  seoTitle: "Eser Keşfet | İlkOku",
  eyebrow: "Eser Havuzu · Keşif",
  title: "Eser Keşfet",
  text: "Yayındaki eserlere bakın, beğendiğinizi favorinize alın, ilgilendiğiniz esere teklif verin.",
  filterTitle: "Eserleri daraltın",
  filterHint: "Süzgeç seçmediğiniz için bütün eserleri görüyorsunuz.",
  placeholder: "Eser adı veya yazar",
  isDeskOpen: true,
  noun: "eser",
  empty: noWork,
  noMatch: noWork,
};

export const authorsPage: ListPage = {
  path: publisherPaths.authors,
  sorts: authorSorts,
  fields: authorFields,
  seoTitle: "Yazar Keşfet | İlkOku",
  eyebrow: "Yazar Havuzu · Keşif",
  title: "Yazar Keşfet",
  text: "Keşfe açık eseri bulunan yazarları inceleyin; üretimlerini ve okur etkileşimini karşılaştırıp yayıneviniz adına beğenin, favorileyin veya takip edin.",
  filterTitle: "Yazarları filtrele",
  filterHint: "Yayında eseri olan bütün yazarları görüyorsunuz.",
  placeholder: placeholders.author,
  isDeskOpen: true,
  noun: "yazar",
  empty: noAuthor,
  noMatch: noAuthor,
};

type CollectionTexts = Pick<ListPage, "path" | "seoTitle" | "title" | "text" | "empty"> & { hints: Record<"work" | "author", string> };

/** Aynı sayfanın eser ve yazar sekmeleri. */
const collection = ({ hints, ...texts }: CollectionTexts): Record<"work" | "author", ListPage> => {
  const base = {
    ...texts,
    sorts: collectionSorts,
    eyebrow: "Yayınevi koleksiyonu",
    isDeskOpen: true,
    noMatch: texts.empty,
  };
  return {
    work: {
      ...base,
      fields: collectionFields,
      filterTitle: "Eserleri daraltın",
      filterHint: hints.work,
      placeholder: placeholders.work,
      noun: "eser",
    },
    author: {
      ...base,
      fields: authorFields,
      fixed: { tip: "yazar" },
      filterTitle: "Yazarları daraltın",
      filterHint: hints.author,
      placeholder: placeholders.author,
      noun: "yazar",
    },
  };
};

export const collectionTabs = { work: "Eserler", author: "Yazarlar" };

export const likesPage = collection({
  path: publisherPaths.likes,
  seoTitle: "Beğendiklerim | İlkOku",
  title: "Beğendiklerim",
  text: "Yayınevinizin beğendiği eserler ve yazarlar.",
  hints: { work: "Tüm beğenilen eserleri görüyorsunuz.", author: "Tüm beğenilen yazarları görüyorsunuz." },
  empty: { title: "Eşleşen beğeni bulunmuyor", text: "Filtreleri değiştirin veya Keşfet ekranından yeni bir kayıt beğenin." },
});

export const favoritesPage = collection({
  path: publisherPaths.favorites,
  seoTitle: "Favorilerim | İlkOku",
  title: "Favorilerim",
  text: "Yayınevinizin favorileri. İlgilendiğiniz esere buradan teklif verebilirsiniz.",
  hints: { work: "Tüm favori eserleri görüyorsunuz.", author: "Tüm favori yazarları görüyorsunuz." },
  empty: { title: "Eşleşen favori bulunmuyor", text: "Filtreleri değiştirin veya Keşfet ekranından yeni bir kayıt favorileyin." },
});

export const followingPage: ListPage = {
  ...collection({
    path: publisherPaths.following,
    seoTitle: "Takip Ettiklerim | İlkOku",
    title: "Takip Ettiklerim",
    text: "Yayınevinizin takip ettiği yazarlar ve yayındaki eserleri.",
    hints: { work: "", author: "Tüm takip edilen yazarları görüyorsunuz." },
    empty: {
      title: "Eşleşen takip edilen yazar bulunmuyor",
      text: "Filtreleri değiştirin veya Yazar Keşfet ekranından yeni bir yazarı takip edin.",
    },
  }).author,
  fixed: undefined,
};

export const workColumns = ["Eser", "Tür / Yaş", "Okur · Favori · Yorum", "Editör", "İşlemler"];

export const workLinks = {
  offer: "Teklif Ver",
  offerStates: { pending: "Teklif verildi", reviewing: "Süreç açık", accepted: "Teklif kabul edildi" },
  open: "Eseri Aç",
  passport: "Pasaport",
  saved: "Eklenme",
  finished: "Tamamlandı",
  ongoing: "Devam ediyor",
};

export const publisherNotifications = {
  seoTitle: "Bildirimler | İlkOku",
  text: "Teklif, ekip, paylaşım ve editör talebi haberleriniz.",
};

export const profilePage = {
  seoTitle: "Yayınevi Bilgileri | İlkOku",
  title: "Yayınevi Bilgileri",
  text: "Yazarların yayınevinizi tanırken gördüğü bilgiler ve kurumsal iletişim.",
  fields: {
    description: "Tanıtım yazısı",
    logoUrl: "Logo bağlantısı",
    websiteUrl: "Web sitesi",
    corporateEmail: "Kurumsal e-posta",
    corporatePhone: "Kurumsal telefon",
    city: "İl",
    district: "İlçe",
    address: "Açık adres",
  },
  logoHint: "Logonuzun internetteki adresi. Kendi sitenizdeki resmin adresini yapıştırabilirsiniz.",
  submit: "Bilgileri kaydet",
  saved: "Yayınevi bilgileri kaydedildi.",
  locked: {
    title: "Değişmesi onay isteyen bilgiler",
    text: "Bu bilgileri düzeltmek için destek@ilkoku.com adresine yazın.",
    facts: { name: "Yayınevi adı", legal: "Resmî unvan", tax: "Vergi dairesi ve numarası", registry: "MERSİS / sicil" },
  },
};
