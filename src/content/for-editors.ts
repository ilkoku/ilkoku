/** Editörler İçin sayfasının bütün metinleri. */
import type { ActionPanel, AudiencePage, TopicGroup } from "@/lib/audience";

export const forEditors: AudiencePage = {
  path: "/editorler-icin",
  title: "Editörler İçin",
  seoTitle: "Editörlük ve Eser Değerlendirme | İlkOku",
  seoDescription: "İlkOku editör yolculuğunu keşfedin: Genel Editör Havuzu, görev kilidi, gerekçeli rapor, bağımsız ikinci görüş, gizlilik ve tamamlanan inceleme kayıtları.",
  updatedAt: "2026-08-26",
  showUpdatedAt: true,
  eyebrow: "Yeni eserlerin gelişiminde profesyonel iz bırak",
  summary: "Yeni eserlerin gelişiminde profesyonel iz bırak: uygun inceleme görevlerini al, metinden izlenebilen gerekçeli raporlar üret, bağımsız ikinci görüş modelinde çalış ve tamamlanan incelemelerini kayıt üzerinden takip et.",
  primary: {
    label: "Editör olarak başla",
    href: "/kayit?rol=editor",
  },
  secondary: {
    label: "İnceleme akışını gör",
    href: "#editor-akisi",
  },
  proof: [
    {
      strong: "Gerçek",
      text: "eser görevleri",
    },
    {
      strong: "2",
      text: "bağımsız görüş",
    },
    {
      strong: "Kayıtlı",
      text: "rapor süreci",
    },
  ],
  image: {
    src: "/trust-pages/for-editors.webp",
    alt: "Ayrı masalarda, aynı eseri birbirinden bağımsız okuyup kurşun kalemle not alan iki editör: gözlüklü bir kadın ve lacivert gömlekli bir erkek",
    focalPoint: "50% 50%",
    captions: [
      {
        role: "editor",
        label: "Uygun eseri seç",
      },
      {
        role: "editor",
        label: "Gerekçelendir",
      },
      {
        role: "editor",
        label: "Yeni bakış ekle",
      },
    ],
  },
  sections: [
    {
      id: "editor-akisi",
      label: "Görev",
    },
    {
      id: "rapor-standardi",
      label: "Rapor",
    },
    {
      id: "bagimsizlik",
      label: "Bağımsızlık",
    },
    {
      id: "gizlilik",
      label: "Gizlilik",
    },
  ],
  promise: {
    role: "editor",
    title: "Yeni bir esere yalnız yorum değil, izlenebilir profesyonel ikinci bakış kazandır.",
    body: [
      "İlkOku editörü, yeni bir eserin gelişim yolculuğuna profesyonel ikinci bakış kazandırır. Buradaki değer yalnız hata bulmak değil; yazarın metnini daha net görmesini sağlayan, somut örneğe ve gerekçeye dayanan uygulanabilir değerlendirme üretmektir.",
      "Editör olarak uygun görevleri alır, belirli eser sürümü üzerinde çalışır ve raporunu bağımsız biçimde tamamlarsın. Yazarın özgün sesi korunurken sen de profesyonel yaklaşımını gerçek eserler üzerinde uygulayabileceğin kayıtlı bir çalışma akışına sahip olursun.",
    ],
  },
};

export const topicGroups: readonly TopicGroup[] = [
  {
    id: "editor-akisi",
    layout: "three",
    eyebrow: "Profesyonel görev akışı",
    title: "Uygun eseri seç, sürümü sabitle, değerlendirmeye odaklan.",
    text: "Görev havuzu yeni eserlerle editörü buluşturur; sürüm kaydı raporun hangi metne dayandığını açık tutar.",
    topics: [
      {
        role: "editor",
        title: "Editör profilinle çalışma alanına katıl.",
        body: [
          "Editör çalışma yüzeyleri editör rolü ve uygun profil bulunan hesaplara açılır. Herkese açık editör profilin, uzmanlık alanını görünür kılan ayrı yüzeydir; özel inceleme alanı ise yalnız üstlendiğin görevlerle bağlantılıdır.",
          "Bu ayrım, editörün profesyonel görünürlüğü ile yazarın çalışma gizliliğini aynı platformda birlikte korur.",
        ],
      },
      {
        role: "editor",
        title: "Uzmanlığına uygun yeni eser görevini seç.",
        body: [
          "Profesyonel inceleme talebi oluşturulmuş eserler uygun aşamada Genel Editör Havuzu'nda görünür. Uzmanlığına ve zamanına uygun görevi seçebilir, üstlendiğinde incelemeyi kendi çalışma alanına alabilirsin.",
          "Birinci editör görevi aldığında atama kilitlenir; böylece aynı inceleme birden fazla kişi tarafından eş zamanlı yürütülmez. İkinci aşama da ayrı ve bağımsız görev olarak ilerler.",
        ],
      },
      {
        role: "editor",
        title: "Raporunu belirli ve izlenebilir eser sürümüne bağla.",
        body: [
          "İyi bir raporun hangi metne dayandığı sonradan anlaşılabilmelidir. Bu nedenle inceleme belirli eser sürümü ve süreç aşaması üzerinden yürür.",
          "Sürümün sabit olması editöre odak sağlar, yazara da raporun hangi metne ilişkin olduğunu açık biçimde görme imkânı verir.",
        ],
      },
    ],
  },
  {
    id: "rapor-standardi",
    layout: "two",
    tinted: true,
    eyebrow: "Profesyonel değerlendirme",
    title: "Gözlemi gerekçeye, gerekçeyi uygulanabilir seçeneğe dönüştür.",
    text: "Her gözlem, metindeki somut bir yere ve bir gerekçeye bağlanır.",
    topics: [
      {
        role: "editor",
        label: "Rapor standardı",
        title: "Metnin güçlü ve geliştirmeye açık yönlerini görünür kıl.",
        body: [
          "Güçlü editör raporu yalnız \"iyi\", \"zayıf\" veya \"değiştirilmeli\" demez. Gözlemi, metindeki yerini, okur deneyimine etkisini ve yazarın değerlendirebileceği seçenekleri birlikte açıklar.",
          "Yapı, anlatıcı, karakter, dil ve üslup, tempo, tutarlılık, tür ve hedef okur gibi alanlar eserin amacı içinde ele alınır. Editörün değeri otoriter hükümden değil, metinden izlenebilen profesyonel gerekçeden gelir.",
        ],
        link: {
          href: "/editoryal-standartlar",
          label: "Editoryal Standartlar",
        },
        night: true,
      },
      {
        role: "writer",
        label: "Yaratıcı karar",
        title: "Seçenek üret; yazarın özgün sesini koru.",
        body: [
          "Editör yazarın yerine eser yazmaz; yazara kendi eserini daha net görebileceği profesyonel bir ayna sunar. Öneri, gerekçe ve seçenek üretir.",
          "Yazar bazı önerileri uygulayabilir, alternatif çözüm geliştirebilir veya yaratıcı tercihini koruyabilir. Bu ilişki, editör ile yazar arasında üstünlük değil profesyonel katkı ilişkisi kurar.",
        ],
      },
    ],
  },
  {
    id: "bagimsizlik",
    layout: "two",
    eyebrow: "İki editörlü yapı",
    title: "Aynı esere iki bağımsız profesyonel pencere aç.",
    text: "İkinci görüş ilk raporu tekrar etmek için değil, esere gerçekten yeni bir bakış eklemek için oluşturulur.",
    topics: [
      {
        role: "editor",
        label: "1. Editör",
        title: "İlk değerlendirmeyi tamamla ve kayıt altına al.",
        body: [
          "Birinci editör raporunu tamamladığında eser bağımsız ikinci görüş aşamasına geçer. İlk rapor tamamlanmış bir profesyonel görüş olarak kayıt altına alınır; ikinci değerlendirme ayrı görev olarak başlar.",
          "Bu model, editörün tek başına nihai hüküm üretmesi yerine eserin iki ayrı profesyonel pencereden değerlendirilmesini sağlar.",
        ],
      },
      {
        role: "editor",
        label: "2. Editör",
        title: "İlk rapordan etkilenmeden esere kendi bakışını ekle.",
        body: [
          "İkinci editör birinci editörle aynı kişi olamaz ve kendi raporunu hazırlarken ilk raporu görmez. Böylece ikinci görüş gerçekten yeni bir bakış üretir.",
          "İki rapor aynı sonuca ulaşmak zorunda değildir. Farklı gerekçeler, yazarın eseri üzerinde daha zengin karşılaştırma yapmasına yardımcı olur.",
        ],
        night: true,
      },
    ],
  },
  {
    id: "gizlilik",
    layout: "three",
    tinted: true,
    eyebrow: "Profesyonel güven",
    title: "Güçlü editörlük, iyi rapor kadar güvenilir çalışma disiplini de ister.",
    text: "Gizlilik, çıkar çatışması ve yetki sınırı yazarın profesyonel incelemeye güvenle başvurabilmesini sağlar.",
    topics: [
      {
        role: "writer",
        label: "Gizlilik",
        title: "Yazarın çalışma alanını güvenle koru.",
        body: [
          "Yayımlanmamış eser metni, özel sürümler, editör notları ve süreç kayıtları yalnız görev amacıyla kullanılır. Profesyonel editörlük, yazara ait çalışma alanına duyulan güvenle birlikte yürür.",
          "Görev için zorunlu olmayan kopyalama, harici depolama veya üçüncü taraf paylaşımı yapılmamalıdır. Bu sınır editörü kısıtlamak için değil, yazarın profesyonel incelemeye güvenle başvurabilmesi için vardır.",
        ],
      },
      {
        role: "editor",
        label: "Bağımsızlık",
        title: "Şeffaflıkla raporunun güvenilirliğini koru.",
        body: [
          "Tarafsız değerlendirmeyi etkileyebilecek kişisel, mesleki veya mali ilişki varsa görevi almadan önce ya da öğrendiğin anda bildir. Şeffaflık, profesyonel itibarın ve rapor güvenilirliğinin parçasıdır.",
          "Uygun durumda görev başka bir editöre bırakılır. Böylece hem editör hem yazar açısından sürecin bağımsızlığı korunur.",
        ],
      },
      {
        role: "editor",
        label: "Kapsam",
        title: "Raporun değerini, hangi soruya cevap verdiğini açık tutarak güçlendir.",
        body: [
          "Rapor metin geliştirme ve profesyonel değerlendirme içindir. Hukuki hüküm, yayınevi kabulü veya ticari başarı kararı gibi bağımsız alanların yerine geçmez.",
          "Bu sınır raporun değerini azaltmaz; editörün hangi alanda uzman katkı sunduğunu daha net gösterir.",
        ],
        link: {
          href: "/telif-bildirimi",
          label: "Telif Bildirimi",
        },
      },
    ],
  },
];

export const records: ActionPanel = {
  role: "editor",
  label: "Çalışma geçmişi",
  title: "Tamamladığın incelemeleri kendi editör çalışma alanında kayıt üzerinden takip et.",
  body: [
    "Birinci veya ikinci editör olarak tamamladığın incelemeler süreç kayıtlarıyla takip edilebilir. Böylece hangi görev ve aşamalarda profesyonel katkı sunduğunu kendi çalışma alanında izleyebilirsin.",
    "Tamamlanan raporlar aynı zamanda kalite standardının gelişmesine yardımcı olan editoryal çalışma geçmişini oluşturur.",
  ],
};

export const start: ActionPanel = {
  role: "editor",
  label: "Sıra sende",
  title: "Yeni eserlerin gelişiminde profesyonel yerini al.",
  body: [
    "Editör hesabını ve profil akışını tamamladıktan sonra sana açık Genel Editör Havuzu'nu ve inceleme görevlerini kullanabilirsin. İlk görevi almadan önce uzmanlığını, zamanını ve olası çıkar çatışmasını değerlendir.",
    "İlkOku'da editör olmak yalnız metin düzeltmek değil; yeni eserlerin gelişiminde gerekçeli, bağımsız ve güvenilir profesyonel bir iz bırakmaktır.",
  ],
  primary: {
    label: "Editör hesabı oluştur",
    href: "/kayit?rol=editor",
  },
  secondary: {
    label: "Önce standartları oku",
    href: "/editoryal-standartlar",
  },
};

export const training = {
  eyebrow: "Editörlüğünü geliştir.",
  title: "Editörlük eğitimini kendi yolundan keşfet.",
  text: "Bir metni yalnızca düzeltmeyi değil; değerlendirmeyi, geliştirmeyi ve yazarı daha güçlü bir esere taşımayı öğren. İhtiyacın olan eğitim alanından başlayarak profesyonel editörlüğünü adım adım güçlendir.",
};

export const firstSteps = {
  eyebrow: "Editörlük Okulu · başlangıç rotası",
  title: "Editörlüğü üç temel beceriyle kur.",
  text: "Önce editörün rolünü ve sınırlarını tanı, sonra metni sistematik değerlendirmeyi öğren ve dil-anlatım düzeyindeki müdahaleyi ayrı bir çalışma katmanı olarak geliştir.",
  items: [
    {
      href: "/editorler-icin/egitim/editorluge-baslama",
      title: "Editörlüğe Başlama",
      text: "Rol, kapsam, kanıt ve profesyonel çalışma sınırlarını kur.",
    },
    {
      href: "/editorler-icin/egitim/metin-degerlendirme",
      title: "Metin Değerlendirme",
      text: "Sorunu sınıflandır, metinden kanıt göster ve uygulanabilir geri bildirim üret.",
    },
    {
      href: "/editorler-icin/egitim/dil-ve-anlatim-editorlugu",
      title: "Dil ve Anlatım Editörlüğü",
      text: "Cümle, ton, tekrar ve akıcılık müdahalelerini yazarın sesini koruyarak yap.",
    },
  ],
};
