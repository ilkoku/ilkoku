export type AdminIcon =
  | "alert"
  | "applications"
  | "archive"
  | "arrow"
  | "authors"
  | "chart"
  | "comments"
  | "dashboard"
  | "editors"
  | "email"
  | "flask"
  | "image"
  | "key"
  | "log"
  | "map"
  | "megaphone"
  | "money"
  | "page"
  | "publishers"
  | "pulse"
  | "readers"
  | "scale"
  | "search"
  | "settings"
  | "shield"
  | "trash"
  | "users"
  | "works";

type WorkLink = { label: string; href: string; icon: AdminIcon };
export type WorkGroup = { label: string; links: WorkLink[] };

export const adminHome = "/sistem-yonetimi";

export const adminPaths = {
  users: `${adminHome}/kullanicilar`,
  writers: `${adminHome}/yazarlar`,
  editors: `${adminHome}/editorler`,
  publishers: `${adminHome}/yayinevleri`,
  readers: `${adminHome}/okuyucular`,
  applications: `${adminHome}/basvurular`,
  roles: `${adminHome}/roller`,
  comments: `${adminHome}/yorumlar`,
  works: `${adminHome}/eserler`,
  readingSecurity: `${adminHome}/okuma-guvenligi`,
  log: `${adminHome}/audit-log`,
  archive: `${adminHome}/arsiv`,
  deletion: `${adminHome}/silme-merkezi`,
  settings: `${adminHome}/ayarlar`,
  sales: `${adminHome}/odeme-sistemi`,
  finance: `${adminHome}/finans-gelirler`,
  legal: "/hukuk",
  emails: `${adminHome}/epostalar`,
  emailOperations: `${adminHome}/eposta-operasyonlari`,
  bookIndex: `${adminHome}/kitap-endeksi`,
  seo: `${adminHome}/power-seo`,
  demo: `${adminHome}/demo`,
  systemStatus: `${adminHome}/sistem-durumu`,
  siteMap: "/harita",
};

export const adminNavigation: WorkGroup[] = [
  {
    label: "Bugün",
    links: [
      { label: "Genel bakış", href: adminHome, icon: "dashboard" },
      { label: "Bildirimler", href: "/bildirimler", icon: "megaphone" },
      { label: "Rol görünümü", href: "/hesabim#rol-gorunumu", icon: "users" },
      { label: "Sistem haritası", href: adminPaths.siteMap, icon: "map" },
    ],
  },
  {
    label: "Kişiler",
    links: [
      { label: "Kullanıcılar", href: adminPaths.users, icon: "users" },
      { label: "Yazarlar", href: adminPaths.writers, icon: "authors" },
      { label: "Okuyucular", href: adminPaths.readers, icon: "readers" },
      { label: "Editörler", href: adminPaths.editors, icon: "editors" },
      { label: "Yayınevleri", href: adminPaths.publishers, icon: "publishers" },
      { label: "Başvurular", href: adminPaths.applications, icon: "applications" },
      { label: "Rol ve yetkiler", href: adminPaths.roles, icon: "key" },
    ],
  },
  {
    label: "Eserler",
    links: [
      { label: "Eserler", href: adminPaths.works, icon: "works" },
      { label: "Yorumlar", href: adminPaths.comments, icon: "comments" },
      { label: "Okuma güvenliği", href: adminPaths.readingSecurity, icon: "shield" },
      { label: "Kitap Endeksi", href: adminPaths.bookIndex, icon: "chart" },
    ],
  },
  {
    label: "Para",
    links: [
      { label: "Ödeme sistemi", href: adminPaths.sales, icon: "money" },
      { label: "Finans ve gelirler", href: adminPaths.finance, icon: "chart" },
    ],
  },
  {
    label: "Hukuk yönetimi",
    links: [
      { label: "Hukuk masası", href: adminPaths.legal, icon: "scale" },
      { label: "Sözleşmeler", href: `${adminPaths.legal}/sozlesmeler`, icon: "applications" },
      { label: "Yayın sözleşmeleri", href: `${adminPaths.legal}/yayin-sozlesmeleri`, icon: "publishers" },
      { label: "Şablonlar ve onaylar", href: `${adminPaths.legal}/sablonlar`, icon: "page" },
      { label: "Yasal metinler", href: `${adminPaths.legal}/yasal-metinler`, icon: "shield" },
    ],
  },
  {
    label: "Sistem",
    links: [
      { label: "Sistem durumu", href: adminPaths.systemStatus, icon: "pulse" },
      { label: "E-postalar", href: adminPaths.emails, icon: "email" },
      { label: "Gitmeyen e-postalar", href: adminPaths.emailOperations, icon: "alert" },
      { label: "SEO denetimi", href: adminPaths.seo, icon: "search" },
      { label: "İşlem kayıtları", href: adminPaths.log, icon: "log" },
      { label: "Ayarlar", href: adminPaths.settings, icon: "settings" },
    ],
  },
  {
    label: "Kayıt bakımı",
    links: [
      { label: "Arşiv", href: adminPaths.archive, icon: "archive" },
      { label: "Silme merkezi", href: adminPaths.deletion, icon: "trash" },
      { label: "Demo verileri", href: adminPaths.demo, icon: "flask" },
    ],
  },
];

export const adminArea = {
  name: "Yönetim",
  home: adminHome,
  groups: adminNavigation,
  search: { path: adminPaths.works, label: "Yönetimde eser ara", placeholder: "Eser veya yazar ara…" },
};

/** Yönetim ve içerik alanlarının ortak çerçevesi. */
export const workFrame = {
  skip: "İçeriğe geç",
  site: "İlkOku ana sayfası",
  areas: "Alanlar",
  menu: "Alanın sayfaları",
  open: "Menüyü aç",
  close: "Menüyü kapat",
  account: "Hesabım",
  logout: "Çıkış",
  dismiss: "Bildirimi kapat",
};
