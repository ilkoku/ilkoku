/** Yayınevleri İçin sayfasının bütün metinleri. */
import type { ActionPanel, AudiencePage, TopicGroup } from "@/lib/audience";

export const forPublishers: AudiencePage = {
  path: "/yayinevleri-icin",
  title: "Yayınevleri İçin",
  seoTitle: "Yayınevleri İçin | Yeni Yazar ve Eser Değerlendirme | İlkOku",
  seoDescription: "İlkOku yayınevi modelini inceleyin: yeni yazar ve eser değerlendirme, okur sinyalleri, Eser Pasaportu, kurumsal çalışma alanı ve rol bazlı erişim.",
  updatedAt: "2026-09-08",
  showUpdatedAt: true,
  eyebrow: "Yeni yazarları daha erken keşfet",
  summary: "Yeni yazar ve eserleri yetkili kurumsal çalışma alanında değerlendirin. İlkOku, yayımlanmış eser sinyallerini, Eser Pasaportu bağlamını ve rol bazlı erişimi düzenli bir inceleme akışında bir araya getirir.",
  primary: {
    label: "Yayınevi olarak başla",
    href: "/kayit?rol=publisher",
  },
  secondary: {
    label: "Keşif akışını gör",
    href: "#yayinevi-kesfi",
  },
  proof: [
    {
      strong: "Yeni",
      text: "eserler",
    },
    {
      strong: "Gerçek",
      text: "okur sinyalleri",
    },
    {
      strong: "Gelişim",
      text: "bağlamı",
    },
  ],
  image: {
    src: "/trust-pages/for-publishers.webp",
    alt: "Üç kişilik yayınevi ekibi masada dosya sayfalarını birlikte değerlendiriyor; önlerinde mor kapaklı bir kitap duruyor",
    focalPoint: "50% 50%",
    captions: [
      {
        role: "publisher",
        label: "Keşfet",
      },
      {
        role: "reader",
        label: "Kısa listeye al",
      },
      {
        role: "writer",
        label: "Gelişimini incele",
      },
    ],
  },
  sections: [
    {
      id: "yayinevi-kesfi",
      label: "Keşif",
    },
    {
      id: "kurumsal-degerlendirme",
      label: "Değerlendirme",
    },
    {
      id: "yetki-sinirlari",
      label: "Yetkiler",
    },
    {
      id: "ticari-surec",
      label: "Sözleşme",
    },
  ],
  promise: {
    role: "publisher",
    title: "Başvuru kutusunu beklemeden yeni eser ve yazarları keşif akışında değerlendirin.",
    body: [
      "İlkOku, yayınevine yalnız gelen dosyaları değerlendiren pasif bir başvuru kutusundan daha geniş bir çalışma zemini sunar. Yetkili kurumsal hesaplar, kendilerine açık yayımlanmış eser bilgilerini, yazar bağlamını ve gerçek okur etkileşimlerini düzenli bir değerlendirme akışında inceleyebilir.",
      "Bir eseri yalnız son dosyasıyla değil, platformdaki gelişim ve değerlendirme bağlamıyla görebilmek editoryal karara ek perspektif kazandırır. İlkOku'nun amacı yayınevinin kararını vermek değil; uygun adayları daha düzenli biçimde değerlendirmesine yardımcı olmaktır.",
    ],
  },
};

export const topicGroups: readonly TopicGroup[] = [
  {
    id: "yayinevi-kesfi",
    layout: "three",
    eyebrow: "Kurumsal keşif",
    title: "Yeni yetenekleri başvuru kutunuza düşmeden önce keşfedin.",
    text: "Keşfe açık eserler, yazar vitrinleri ve okur sinyalleri yeni adayları daha erken fark etmek için ortak başlangıç noktası oluşturur.",
    topics: [
      {
        role: "publisher",
        title: "Kurumsal keşfi ekip rolünüze göre düzenleyin.",
        body: [
          "Yayınevi hesabı, kurumsal değerlendirme yüzeylerini kişisel okur deneyiminden ayırır. Kurum içindeki kullanıcılar görevlerine göre farklı erişimlerle çalışabilir.",
          "Bu yapı, yeni eserleri tarayan kişi ile daha ileri değerlendirme yapan kullanıcının aynı yetkilere sahip olmak zorunda olmadığı düzenli bir çalışma zemini oluşturur.",
        ],
      },
      {
        role: "writer",
        title: "Yetkinize açık eser ve yazarları değerlendirin.",
        body: [
          "Yayınevi çalışma alanında size açık eser, yazar, tür ve mevcut diğer yayın sinyallerini kullanarak ilgi alanınızı daraltabilirsiniz. Bu kurumsal yüzey, herkese açık bir eser veya yazar kataloğuyla aynı şey değildir; erişim rol ve yetki sınırlarıyla çalışır.",
          "Değerlendirme yalnız görünür veya yetkilendirilmiş veriyi kullanır. Yayımlanmamış taslak, özel kullanıcı bilgisi veya ayrıca izin gerektiren içerik kendiliğinden açılmaz.",
        ],
      },
      {
        role: "reader",
        title: "İlgi sinyallerini kurumsal kısa listeye dönüştürün.",
        body: [
          "İlginizi çeken eser veya yazarları size sunulan favori ve takip sinyalleriyle kendi değerlendirme radarınızda tutabilirsiniz. Bu araçlar, geniş aday havuzundan daha küçük ve anlamlı bir ilgi listesi oluşturmanıza yardımcı olur.",
          "Yazar açısından bu sinyaller ilgi göstergesidir; yayınevi açısından ise sonraki değerlendirmeyi düzenleyen çalışma verisidir. Bağlayıcı ticari adım, daha sonra ayrı karar ve süreçlerle oluşur.",
        ],
      },
    ],
  },
  {
    id: "kurumsal-degerlendirme",
    layout: "three",
    tinted: true,
    eyebrow: "Eserin gelişim bağlamı",
    title: "Yalnız son dosyayı değil, eserin yolculuğunu da değerlendirin.",
    text: "Eser Pasaportu, ekip içi paylaşım ve editör talebi, keşiften sonraki değerlendirmeyi düzenli tutar.",
    topics: [
      {
        role: "publisher",
        label: "Kurumsal paylaşım",
        title: "Beğendiğiniz eseri ekip arkadaşınıza gönderin.",
        body: [
          "Bir eseri ya da yazarı kısa bir notla ekibinizden seçtiğiniz kişilere gönderirsiniz. Gönderdiğiniz kayıt onların “Benimle Paylaşılanlar” sayfasında durur.",
          "Amaç, bir eserin tek kişinin ekranında kalması yerine kurum içi değerlendirme izine dönüşmesini sağlarken özel erişimi gereksiz biçimde genişletmemektir.",
        ],
      },
      {
        role: "writer",
        label: "Eser Pasaportu",
        title: "Eserin İlkOku içindeki oluşum ve gelişim çizgisini ek bağlam olarak görün.",
        body: [
          "Yetkili Eser Pasaportu görünümü, eserin İlkOku içindeki oluşum ve gelişim çizgisini anlamaya yardımcı olabilir. Yayınevi açısından bu, yalnız son dosyayı değil eserin platformdaki yolculuğunu değerlendirmeye yarayan ek bağlamdır.",
          "Pasaport bilgisi ile özel tam metin erişimi ayrı yetkilerdir. Gelişim izini görmek, yazarın gizli taslaklarının kendiliğinden açılması anlamına gelmez.",
        ],
        night: true,
      },
      {
        role: "editor",
        label: "Profesyonel inceleme",
        title: "Tamamlanmış eser için İlkOku editöründen rapor isteyin.",
        body: [
          "Bütün bölümleri yayımlanmış bir eser için özellikle bakılmasını istediğiniz noktaları yazar, inceleme istersiniz. Talebi alan editör raporunu yayınevinize teslim eder.",
          "Bu rapor, yazarın kendi eseri için istediği editör incelemesinden ayrıdır.",
        ],
        link: {
          href: "/editoryal-standartlar",
          label: "Editoryal Standartlar",
        },
      },
    ],
  },
  {
    id: "yetki-sinirlari",
    layout: "wideFirst",
    eyebrow: "Kurumsal güven",
    title: "Doğru ekip üyesine doğru erişim verin.",
    text: "Keşif yapan, özel içerik gören ve ileri ticari süreçleri yöneten kullanıcıların aynı yetki düzeyinde olması gerekmez.",
    topics: [
      {
        role: "publisher",
        label: "Ekip ve yetkiler",
        title: "Ekip üyelerini rol ve yetki sınırlarıyla yönetin.",
        body: [
          "Kurumsal çalışma alanında değerlendirme, özel içerik ve ileri işlemler aynı erişim düzeyi olmak zorunda değildir. Doğru kullanıcıya doğru yetki verilmesi hem değerlendirme hızını hem de eser güvenini destekler.",
          "En geniş erişimin varsayılan olmadığı yaklaşım, yayınevinin kendi ekip yapısına göre daha düzenli çalışma modeli kurmasına yardımcı olur.",
        ],
        night: true,
      },
      {
        role: "publisher",
        label: "Gizlilik",
        title: "Gizli ve yetkili içeriği görev amacıyla kullanın.",
        body: [
          "Yetkiyle açılan özel içerik, dosya, rapor veya çalışma kaydı yalnız kurumsal değerlendirme amacıyla kullanılmalıdır. Yazarın güvenle profesyonel sürece katılabilmesi için erişim ile sınırsız kullanım birbirinden ayrılır.",
          "Bu güven katmanı yayınevi açısından da önemlidir; kurum içinde kimin hangi bilgiye hangi amaçla eriştiğinin net olması değerlendirme sürecini daha profesyonel hâle getirir.",
        ],
        link: {
          href: "/telif-bildirimi",
          label: "Telif Bildirimi",
        },
      },
    ],
  },
  {
    id: "ticari-surec",
    layout: "two",
    tinted: true,
    eyebrow: "Keşiften karara",
    title: "Keşfettiğiniz eseri kendi yayın karar sürecinize taşıyın.",
    text: "İlkOku aday bulmayı ve değerlendirme bağlamını güçlendirir; yayın ve ticari karar kurumunuzun profesyonel sürecinde şekillenir.",
    topics: [
      {
        role: "publisher",
        label: "Yayın kararı",
        title: "Sözleşme ve yayın planını platform değerlendirmesinden ayrı tutun.",
        body: [
          "İlkOku'daki kurumsal değerlendirme, yayınevinin yeni adayları fark ettiği ilk katmanlardan biridir. Yayın kararı, sözleşme, haklar, basım koşulları ve ticari hükümler ise ayrı profesyonel yaşam döngüleridir.",
          "Bu ayrım değerlendirmeyi zayıflatmaz; tam tersine yayınevinin önce doğru eseri bulmasına, sonra kendi editoryal ve ticari karar mekanizmasını işletmesine imkân verir.",
        ],
      },
      {
        role: "publisher",
        label: "Gerçekçi beklenti",
        title: "İlkOku seçim alanınızı büyütür; yayın kararını kurumunuz verir.",
        body: [
          "İlkOku değerlendirme alanını genişletir; yayınevinin editoryal ve ticari kararını devralmaz. Bir eserin platformda ilgi görmesi veya profesyonel değerlendirmeden geçmesi, kurumunuz açısından otomatik yayın kararı oluşturmaz.",
          "Asıl değer garantide değil seçim alanındadır: yeni yazarları daha erken fark etmek, adayları düzenli sinyallerle incelemek ve kendi yayın çizginize uygun eserleri daha bilinçli değerlendirmek.",
        ],
      },
    ],
  },
];

export const start: ActionPanel = {
  role: "publisher",
  label: "Kurumsal başlangıç",
  title: "Yayınevi olarak başlayın.",
  body: [
    "Kurumsal hesabınızı oluşturduktan ve gerekli erişimler açıldıktan sonra size sunulan değerlendirme yüzeylerinden yeni eser ve yazarları incelemeye başlayabilirsiniz. Yayın çizginize uygun türleri ve eser sinyallerini kurumunuzun kendi ölçütleriyle değerlendirin.",
    "İlkOku yayınevine \"hangi eseri basmalısınız\" demez. Daha değerli bir başlangıç sunar: yeni bir sesi daha erken ve daha düzenli bir bağlam içinde değerlendirme imkânı.",
  ],
  primary: {
    label: "Yayınevi hesabı oluştur",
    href: "/kayit?rol=publisher",
  },
  secondary: {
    label: "Zaten hesabım var",
    href: "/giris",
  },
};

export const related = {
  eyebrow: "İlkOku içinde devam et",
  title: "Keşif kararınızı eser yolculuğunun diğer sinyalleriyle güçlendirin.",
  items: [
    {
      href: "/nasil-calisir",
      title: "Nasıl Çalışır?",
      text: "Bir eserin yazardan okura, editöre ve yayınevi keşfine uzanan yolculuğunu görün.",
    },
    {
      href: "/yazarlar-icin",
      title: "Yazarlar İçin",
      text: "Yazarın eseri nasıl geliştirdiğini ve keşfe açtığını inceleyin.",
    },
    {
      href: "/editoryal-standartlar",
      title: "Editoryal Standartlar",
      text: "Profesyonel editör görüşünün esere nasıl ek bağlam kattığını görün.",
    },
    {
      href: "/telif-bildirimi",
      title: "Telif Bildirimi",
      text: "Eser haklarıyla ilgili platform içi bildirim yolunu inceleyin.",
    },
  ],
};
