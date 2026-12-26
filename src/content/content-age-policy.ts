/** İçerik ve Yaş Politikası sayfasının bütün metinleri. */
import type { ActionPanel, AudiencePage, Statement } from "@/lib/audience";

export const contentAgePolicy: AudiencePage = {
  path: "/icerik-ve-yas-politikasi",
  title: "İçerik ve Yaş Politikası",
  titleLines: [
    "İçerik ve",
    "Yaş",
    "Politikası",
  ],
  seoTitle: "İçerik ve Yaş Politikası | İlkOku",
  seoDescription: "İlkOku eserlerinde Tüm Yaşlar, 13+, 16+ ve 18+ sınıflarını; içerik uyarılarını, yazar beyanını ve yaşa bağlı erişim sınırlarını inceleyin.",
  updatedAt: "2026-09-08",
  showUpdatedAt: true,
  eyebrow: "Okur güvenle keşfetsin",
  summary: "Her eser doğru okurla buluşsun: İlkOku'nun yaş sınıfları ve içerik uyarıları, okura okumaya başlamadan önce neyle karşılaşacağını gösterirken yazarın eserini doğru kitleye sunmasına yardımcı olur.",
  primary: { label: "Okur olarak katıl", href: "/kayit?rol=reader" },
  secondary: { label: "Sınıflandırmayı incele", href: "#yas-siniflari" },
  proof: [
    { strong: "4", text: "yaş sınıfı" },
    { strong: "6", text: "içerik uyarısı" },
    { strong: "Açık", text: "okuma öncesi bilgi" },
  ],
  image: {
    src: "/trust-pages/content-age-policy.webp",
    alt: "Yaşlı bir okur ve torunu, rafları farklı renkte kumaş ayraçlarla ayrılmış bir kitaplığın önünde birlikte kitap seçiyor",
    focalPoint: "50% 50%",
    captions: [
      { role: "reader", label: "Önceden bil" },
      { role: "writer", label: "Doğru sınıflandır" },
      { role: "reader", label: "Güvenle keşfet" },
    ],
  },
  sections: [
    { id: "yas-siniflari", label: "Yaş sınıfları" },
    { id: "uyarilar", label: "Uyarılar" },
    { id: "yazar", label: "Yazar" },
    { id: "bildirim", label: "Bildirim" },
  ],
  promise: {
    role: "reader",
    title: "Doğru sınıflandırma, okura eseri güvenle seçme özgürlüğü verir.",
    body: [
      "İlkOku'da içerik sınıflandırmasının amacı okuru korkutmak değil, doğru eserle doğru beklentiyle buluşturmaktır. Yaş sınıfı ve içerik uyarıları; okurun bir eseri seçerken daha bilinçli karar vermesini, yazarın da eserini hangi yoğunlukta sunduğunu açıkça belirtmesini sağlar.",
      "Bu bilgiler kalite puanı değildir. Bir eserin iyi ya da kötü olduğunu değil, içeriğin genel yoğunluğunu ve hassas temalarını okumadan önce görünür kılar.",
    ],
  },
};

export const ratings = {
  id: "yas-siniflari",
  eyebrow: "Doğru eser, doğru okur",
  title: "Her eser doğru okurla buluşsun.",
  text: "Yaş sınıfı, eserin en yoğun içeriğini önceden görünür kılar ve okurun bilinçli seçim yapmasına yardımcı olur.",
  items: [
    {
      badge: "T",
      title: "Tüm yaşlar",
      text: "Geniş okur kitlesi için belirgin yoğun tema içermez.",
    },
    {
      badge: "13+",
      title: "Genç okur",
      text: "Hafif veya sınırlı hassas temalar içerebilir.",
    },
    {
      badge: "16+",
      title: "Daha yoğun tema",
      text: "Şiddet, ağır dil veya hassas konu yoğunlaşabilir.",
    },
    {
      badge: "18+",
      title: "Yetişkin içerik",
      text: "Doğrulanmış yaş erişimi etkinleşene kadar keşif yüzeyine çıkmaz.",
    },
  ],
  table: {
    columns: [
      "Sınıf",
      "Başlangıç ölçütü",
      "Erişim durumu",
    ],
    rows: [
      [
        "Tüm yaşlar",
        "Küçük okurlar dahil geniş kitle için belirgin yoğun şiddet, ağır dil, cinsel tema, madde kullanımı veya yoğun rahatsız edici içerik barındırmayan eserler",
        "Yayımlanabilir; herkese açık eser vitrini erişilebilir olabilir",
      ],
      [
        "13+",
        "Hafif ya da sınırlı şiddet, sert dil, korku, romantik veya hassas temalar içerebilen eserler",
        "Yayımlanabilir; herkese açık eser vitrini erişilebilir olabilir",
      ],
      [
        "16+",
        "Daha yoğun şiddet, ağır dil, cinsel tema, kendine zarar, istismar, madde kullanımı veya rahatsız edici sahneler içerebilen eserler",
        "Yayımlanabilir; herkese açık eser vitrini erişilebilir olabilir",
      ],
      [
        "18+",
        "Yalnız yetişkin okura yönelik yoğun temalar içeren eserler",
        "Yalnız yaş doğrulaması yapılmış ve 18+ içerik erişimine ayrıca açık onay vermiş yetişkin üyeler için açık",
      ],
    ],
  },
  notes: [
    "Sınıf, eserin tamamındaki en yoğun içeriğe göre seçilir. Tek bir bölüm daha yüksek sınıf gerektiriyorsa eser de o sınıfta beyan edilir. Böylece okur yalnız ilk bölüme bakılarak oluşturulmuş yanıltıcı bir etiketle karşılaşmaz.",
    "18+ eserler İlkOku'da yayımlanabilir; ancak anonim ziyaretçilere, arama motoru keşif yüzeylerine ve yaş/onay şartlarını karşılamayan hesaplara gösterilmez. 18+ erişimi için iki ayrı koşul birlikte aranır: hesabın doğum bilgisi üzerinden 18 yaşını doldurduğunun doğrulanması ve kullanıcının 18+ içerikleri görmek ve okumak istediğine ayrıca açık onay vermesi. Bu ikinci tercih daha sonra Hesabım alanından kapatılabilir.",
  ],
} as const;

export const warnings = {
  id: "uyarilar",
  eyebrow: "Okur seçimini bilinçli yapsın",
  title: "İçerik uyarıları sürprizi azaltır, keşfi kolaylaştırır.",
  text: "Uyarılar okura karşılaşabileceği temayı söyler; yaş sınıfı ise genel yoğunluğu gösterir.",
  labels: [
    "Şiddet",
    "Ağır dil",
    "Cinsel temalar",
    "Kendine zarar veya istismar",
    "Alkol veya madde",
    "Korku veya rahatsız edici içerik",
  ],
  body: [
    "Yaş sınıfı genel yoğunluğu, içerik uyarısı ise okurun karşılaşabileceği temayı daha somut anlatır. İlkOku şu uyarı alanlarını kullanır:",
    [
      "Şiddet: fiziksel şiddet, yaralanma veya tehdit anlatımı.",
      "Ağır dil: yoğun küfür, hakaret veya sert dil.",
      "Cinsel temalar: cinsellik, çıplaklık veya yetişkin ilişki temaları.",
      "Kendine zarar veya istismar: kendine zarar, intihar, istismar ya da travma temaları.",
      "Alkol veya madde: alkol, tütün ya da madde kullanımı.",
      "Korku veya rahatsız edici içerik: yoğun korku, dehşet veya sarsıcı sahneler.",
    ],
    "13+, 16+ veya 18+ sınıfında en az bir içerik uyarısı seçilir. Uyarılar eserin sürprizini bozmak için değil, okura kendi hassasiyetine göre seçim yapabileceği başlangıç bilgisi vermek için kullanılır.",
  ],
} as const;

export const responsibility: readonly Statement[] = [
  {
    id: "yazar",
    role: "writer",
    label: "Yazarın katkısı",
    title: "Eserini doğru tanımla; doğru okurun seni daha kolay keşfetmesini sağla.",
    body: [
      "Yazar, eserini oluştururken yaş sınıfını ve gerekli içerik uyarılarını seçer. Yeni bölüm veya revizyon eserin yoğunluğunu değiştiriyorsa sınıflandırma da yayın öncesinde güncellenir.",
      "Doğru sınıflandırma yalnız bir kural değil, doğru okura ulaşmanın parçasıdır. Yazar hedef kitlesini düşünürken eserin gerçek içeriğini olduğundan daha hafif göstermemeli; şüphe halinde daha koruyucu üst sınıfı seçmelidir.",
    ],
  },
  {
    role: "reader",
    label: "Okurun seçimi",
    title: "Okur, okumaya başlamadan önce yaş sınıfını ve uyarıları birlikte görür.",
    body: [
      "Tüm yaşlar, 13+ ve 16+ eserler için herkese açık bir eser vitrini gösterildiğinde yaş sınıfı ve seçili içerik uyarıları \"Okumaya Başla\" işleminden önce görünür. Bölüm okumaya geçtiğinde üyelik, giriş ve ilgili erişim kuralları devreye girer.",
      "18+ eserler anonim ziyaretçiye gösterilmez. Yaş doğrulaması yapılmış ve ayrıca 18+ içerik onayı vermiş yetişkin üye için eser sayfası, bölüm okuma ve Eser Pasaportu gibi doğrudan bağlantılar aynı erişim kontrolünden geçer.",
      "Böylece okur yalnız kapağa veya kısa tanıtıma bakmak zorunda kalmaz. Eserin genel yoğunluğu hakkında daha bilinçli seçim yapabilir.",
    ],
  },
];

export const boundaries: readonly Statement[] = [
  {
    label: "Keşif vitrini",
    title: "Başlık, kapak ve açıklama herkes için davetkâr ve güvenli kalır.",
    body: [
      "Tüm yaşlar, 13+ ve 16+ eserlerde herkese açık eser vitrini etkin olduğunda kapak, başlık, kısa açıklama, yazar adı ve sınıflandırma bilgileri üyelik olmadan görülebilir. Bölüm metni bu açık vitrinin parçası değildir. 18+ eserlerin tanıtım yüzeyi ise yalnız iki erişim koşulunu karşılayan yetişkin üyeye açılır.",
      "16+ ve 18+ olarak sınıflandırılmış eserlerin tanıtım yüzeyi, yoğun veya açık rahatsız edici içeriği doğrudan göstermek zorunda değildir. Tanıtım, merak uyandırırken okurun sınırlarını habersiz aşmamalıdır.",
    ],
  },
  {
    label: "Net çerçeve",
    title: "Yaş etiketi içeriği açıklar; platform kurallarını değiştirmez.",
    body: [
      "Yaş sınıflandırması, izin verilen bir eserin hangi okur kitlesine ve hangi uyarılarla sunulacağını düzenler. Hukuka aykırı veya platform kurallarını ihlal eden içerik yalnızca bir yaş etiketi eklenerek kabul edilebilir hâle gelmez.",
      "Bu ayrım, yaş sınıfını bir sansür aracı değil, okur bilgilendirme ve doğru erişim aracı olarak tutar.",
    ],
    link: { label: "Kullanım Şartları", href: "/yasal/kullanim-sartlari" },
    night: true,
  },
];

export const existingWorks = {
  from: "Sınıflandırılmadı",
  to: "Doğru sınıfa hazırla",
  label: "Güvenli geçiş",
  title: "Eski eserler de sınıflandırılarak keşfe hazırlanır.",
  body: [
    "Sınıflandırma alanları eklenmeden önce oluşturulmuş eserler otomatik olarak \"Tüm yaşlar\" sayılmaz. Yazar eseri yeniden düzenlediğinde veya yayınladığında sınıfını ve gerekli uyarıları tamamlar.",
    "\"Sınıflandırılmadı\" ifadesi içeriğin güvensiz olduğu anlamına gelmez; yalnızca gerekli beyanın henüz tamamlanmadığını gösterir.",
  ],
} as const;

export const report: ActionPanel = {
  id: "bildirim",
  role: "editor",
  label: "Topluluğun katkısı",
  title: "Yanlış sınıflandırmayı birlikte düzeltmek için bildirim yolu açık.",
  body: [
    "Bir eserin sınıfı veya uyarılarıyla görünen içeriği arasında belirgin uyumsuzluk fark edilirse İlkOku İletişim kanalından eser bağlantısı ve sorunu anlamaya yetecek kısa bilgi gönderilebilir.",
    "Bildirim, okurun güvenli deneyimini korumaya yardımcı olan bir başlangıçtır. İlkOku mevcut kayıtları ve görünür yüzeyleri inceleyebilir; gerekli durumda sınıfın düzeltilmesini veya erişimin uygun biçimde sınırlandırılmasını isteyebilir.",
  ],
  primary: { label: "Sınıflandırma bildirimi gönder", href: "/iletisim" },
};

export const related = {
  eyebrow: "İlkOku içinde devam et",
  title: "Güvenli keşiften gerçek eserlere geç.",
  items: [
    {
      href: "/kayit?rol=reader",
      title: "Okur olarak katıl",
      text: "Yaş sınıfı ve uyarıları gör; okumaya geçtiğinde üyelikle devam et.",
    },
    {
      href: "/nasil-calisir",
      title: "Nasıl Çalışır?",
      text: "Eserin fikirden keşfe uzanan yolculuğunu incele.",
    },
    {
      href: "/editoryal-standartlar",
      title: "Editoryal Standartlar",
      text: "Hedef okurun profesyonel değerlendirmedeki yerini öğren.",
    },
    {
      href: "/yazarlar-icin",
      title: "Yazarlar İçin",
      text: "Eserini doğru sınıflandırıp keşfe nasıl açacağını gör.",
    },
  ],
} as const;
