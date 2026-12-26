export type NavLink = { label: string; href: string };
export type NavGroup = { title: string; links: readonly NavLink[] };
export type NavMenu = { id: string; label: string; href: string; groups: readonly NavGroup[] };

/** Üst çubuk menüleri. `href`, menü adına tıklanınca açılan sayfadır. */
export const mainMenus: readonly NavMenu[] = [
  {
    id: "yazar",
    label: "Yazar",
    href: "/yazarlar-icin",
    groups: [
      {
        title: "Yazarlığı keşfet",
        links: [
          { label: "Yazarlar İçin", href: "/yazarlar-icin" },
          { label: "Yazar Ol", href: "/kayit?rol=writer" },
          { label: "Nasıl Çalışır?", href: "/nasil-calisir" },
        ],
      },
      {
        title: "Yazarlık Okulu",
        links: [
          { label: "Kurgu", href: "/yazarlar-icin/kurgu" },
          { label: "Edebiyat", href: "/yazarlar-icin/edebiyat" },
          { label: "Senaryo ve Sahne", href: "/yazarlar-icin/senaryo-ve-sahne" },
          { label: "Akademik", href: "/yazarlar-icin/akademik" },
          { label: "Bilgilendirici", href: "/yazarlar-icin/bilgilendirici" },
          { label: "Çocuk ve Gençlik", href: "/yazarlar-icin/cocuk-ve-genclik" },
          { label: "Çizgi Anlatı", href: "/yazarlar-icin/cizgi-anlati" },
        ],
      },
      {
        title: "Öne Çıkan Türler",
        links: [
          { label: "Roman", href: "/yazarlar-icin/kurgu/roman" },
          { label: "Öykü", href: "/yazarlar-icin/kurgu/oyku" },
          { label: "Fantastik", href: "/yazarlar-icin/kurgu/fantastik" },
          { label: "Bilim Kurgu", href: "/yazarlar-icin/kurgu/bilim-kurgu" },
          { label: "Distopya", href: "/yazarlar-icin/kurgu/distopya" },
          { label: "Şiir", href: "/yazarlar-icin/edebiyat/siir" },
          { label: "Dedektif", href: "/yazarlar-icin/kurgu/dedektif" },
        ],
      },
    ],
  },
  {
    id: "okur",
    label: "Okur",
    href: "/okurlar-icin",
    groups: [
      {
        title: "Okurluğa başla",
        links: [
          { label: "Okurlar İçin", href: "/okurlar-icin" },
          { label: "Okuyucu Ol", href: "/kayit?rol=reader" },
          { label: "Eserler", href: "/eserler" },
        ],
      },
      {
        title: "Okurluk Okulu",
        links: [
          { label: "Okumaya Başlama", href: "/okurlar-icin/okumaya-baslama" },
          { label: "Aktif Okuma", href: "/okurlar-icin/aktif-okuma" },
          { label: "Edebi Okuma", href: "/okurlar-icin/edebi-okuma" },
          { label: "Karakter ve Hikâye Analizi", href: "/okurlar-icin/karakter-ve-hikaye-analizi" },
        ],
      },
      {
        title: "İleri okuma",
        links: [
          { label: "Türleri Okumak", href: "/okurlar-icin/turleri-okumak" },
          { label: "Eleştirel Okuma", href: "/okurlar-icin/elestirel-okuma" },
          { label: "Yorum ve Eleştiri Yazma", href: "/okurlar-icin/yorum-ve-elestiri-yazma" },
          { label: "Okuma Kültürü", href: "/okurlar-icin/okuma-kulturu" },
        ],
      },
    ],
  },
  {
    id: "editor",
    label: "Editör",
    href: "/editorler-icin",
    groups: [
      {
        title: "Editörlüğü keşfet",
        links: [
          { label: "Editörler İçin", href: "/editorler-icin" },
          { label: "Editörler", href: "/editorler" },
          { label: "Editör Başvurusu", href: "/kayit?rol=editor" },
          { label: "Editoryal Standartlar", href: "/editoryal-standartlar" },
        ],
      },
      {
        title: "Editörlük Okulu",
        links: [
          { label: "Editörlüğe Başlama", href: "/editorler-icin/egitim/editorluge-baslama" },
          { label: "Metin Değerlendirme", href: "/editorler-icin/egitim/metin-degerlendirme" },
          { label: "Yapısal Editörlük", href: "/editorler-icin/egitim/yapisal-editorluk" },
          { label: "Dil ve Anlatım Editörlüğü", href: "/editorler-icin/egitim/dil-ve-anlatim-editorlugu" },
        ],
      },
      {
        title: "Profesyonel editörlük",
        links: [
          { label: "Tür Editörlüğü", href: "/editorler-icin/egitim/tur-editorlugu" },
          { label: "Editör Notu ve Geri Bildirim", href: "/editorler-icin/egitim/editor-notu-ve-geri-bildirim" },
          { label: "Yazarla Çalışmak", href: "/editorler-icin/egitim/yazarla-calismak" },
          {
            label: "Yayıncılık ve Profesyonel Editörlük",
            href: "/editorler-icin/egitim/yayincilik-ve-profesyonel-editorluk",
          },
        ],
      },
    ],
  },
  {
    id: "yayinevi",
    label: "Yayınevi",
    href: "/yayinevleri-icin",
    groups: [
      {
        title: "Yayınevleri için",
        links: [
          { label: "Yayınevleri İçin", href: "/yayinevleri-icin" },
          { label: "Yayınevi Ol", href: "/kayit?rol=publisher" },
        ],
      },
      {
        title: "Platform",
        links: [
          { label: "Nasıl Çalışır?", href: "/nasil-calisir" },
          { label: "Editoryal Standartlar", href: "/editoryal-standartlar" },
        ],
      },
    ],
  },
  {
    id: "ilkoku",
    label: "İlkOku",
    href: "/hakkimizda",
    groups: [
      {
        title: "İlkOku'yu tanı",
        links: [
          { label: "Hakkımızda", href: "/hakkimizda" },
          { label: "Nasıl Çalışır?", href: "/nasil-calisir" },
        ],
      },
      {
        title: "Güven",
        links: [
          { label: "Editoryal Standartlar", href: "/editoryal-standartlar" },
          { label: "İçerik ve Yaş Politikası", href: "/icerik-ve-yas-politikasi" },
          { label: "Topluluk Kuralları", href: "/topluluk-kurallari" },
          { label: "Telif Bildirimi", href: "/telif-bildirimi" },
        ],
      },
    ],
  },
  {
    id: "kitap-endeksi",
    label: "Kitap Endeksi",
    href: "/en-cok-satanlar",
    groups: [
      {
        title: "Ana Listeler",
        links: [
          { label: "En Çok Satanlar", href: "/en-cok-satanlar" },
          { label: "Türkiye", href: "/en-cok-satanlar/turkiye" },
          { label: "Yeni Çıkanlar", href: "/yeni-cikanlar" },
          { label: "Dünya", href: "/en-cok-satanlar/dunya" },
        ],
      },
      {
        title: "Çok Satan Analizleri",
        links: [
          { label: "Çok Satanlara Yeni Girenler", href: "/en-cok-satanlar/cok-satanlara-yeni-girenler" },
          { label: "Çok Satanlarda Yükselenler", href: "/en-cok-satanlar/cok-satanlarda-yukselenler" },
          {
            label: "Birden Fazla Listede Çok Satanlar",
            href: "/en-cok-satanlar/birden-fazla-listede-cok-satanlar",
          },
          { label: "Uzun Süredir Çok Satanlar", href: "/en-cok-satanlar/uzun-suredir-cok-satanlar" },
        ],
      },
    ],
  },
  {
    id: "destek",
    label: "Destek",
    href: "/yardim",
    groups: [
      {
        title: "Destek",
        links: [
          { label: "Yardım Merkezi", href: "/yardim" },
          { label: "İletişim", href: "/iletisim" },
          { label: "Site Haritası", href: "/site-haritasi" },
        ],
      },
    ],
  },
];

export const footerColumns: readonly NavGroup[] = [
  {
    title: "Platform",
    links: [
      { label: "Eserler", href: "/eserler" },
      { label: "Yazarlar", href: "/yazarlar" },
      { label: "Türler", href: "/turler" },
      { label: "Hakkımızda", href: "/hakkimizda" },
      { label: "Nasıl Çalışır?", href: "/nasil-calisir" },
      { label: "En Çok Satanlar", href: "/en-cok-satanlar" },
    ],
  },
  {
    title: "İlkOku'da",
    links: [
      { label: "Yazarlar İçin", href: "/yazarlar-icin" },
      { label: "Okurlar İçin", href: "/okurlar-icin" },
      { label: "Editörler İçin", href: "/editorler-icin" },
      { label: "Yayınevleri İçin", href: "/yayinevleri-icin" },
    ],
  },
  {
    title: "Güven & Standartlar",
    links: [
      { label: "Editoryal Standartlar", href: "/editoryal-standartlar" },
      { label: "İçerik ve Yaş", href: "/icerik-ve-yas-politikasi" },
      { label: "Topluluk Kuralları", href: "/topluluk-kurallari" },
      { label: "Telif Bildirimi", href: "/telif-bildirimi" },
    ],
  },
  {
    title: "Hesap",
    links: [
      { label: "Giriş Yap", href: "/giris" },
      { label: "Üye Ol", href: "/#roller" },
      { label: "Şifremi Unuttum", href: "/sifremi-unuttum" },
    ],
  },
  {
    title: "Destek",
    links: [
      { label: "Yardım Merkezi", href: "/yardim" },
      { label: "İletişim", href: "/iletisim" },
      { label: "Site Haritası", href: "/site-haritasi" },
    ],
  },
];

export const legalLinks: readonly NavLink[] = [
  { label: "Kullanım Şartları", href: "/yasal/kullanim-sartlari" },
  { label: "Gizlilik Politikası", href: "/yasal/gizlilik-politikasi" },
  { label: "KVKK", href: "/yasal/kvkk" },
  { label: "Çerez Politikası", href: "/yasal/cerez-politikasi" },
  { label: "Telif Hakkı Politikası", href: "/yasal/telif-hakki-politikasi" },
];
