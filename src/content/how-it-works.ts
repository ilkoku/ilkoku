/** Nasıl Çalışır sayfasının bütün metinleri. */
import type { AudiencePage, RoleName } from "@/lib/audience";

export const howItWorks: AudiencePage = {
  path: "/nasil-calisir",
  title: "İlkOku Nasıl Çalışır?",
  seoTitle: "İlkOku Nasıl Çalışır? | Yazar, Okur, Editör ve Yayınevi",
  seoDescription: "İlkOku'da eser oluşturma, yayınlama, üyelikle okuma, okur geri bildirimi, iki aşamalı editör incelemesi, Eser Pasaportu ve yayınevi süreçlerini incele.",
  updatedAt: "2026-10-12",
  eyebrow: "İlkOku'da eser yolculuğu",
  summary: "İlkOku, yazarların eserlerini oluşturabildiği, geliştirebildiği ve yayımlayabildiği dijital bir yazar platformudur. Okurlar yayımlanmış eserlerle buluşabilir, editörler bağımsız incelemeler yapabilir ve yetkili yayınevleri uygun eserleri değerlendirebilir.",
  primary: { label: "Eserini oluşturmaya başla", href: "/kayit?rol=writer" },
  secondary: { label: "Okur olarak katıl", href: "/kayit?rol=reader" },
  proof: [
    { strong: "9", text: "eser yolculuğu adımı" },
    { strong: "2", text: "bağımsız editör görüşü" },
    { strong: "4", text: "rol tek ekosistemde" },
  ],
  image: {
    src: "/how-it-works/journey.webp",
    alt: "Aynı masada yan yana dört kişi: yazar defterine yazıyor, editör sayfaya not düşüyor, okur bir sayfa okuyor, yayıncı mor kapaklı kitabı inceliyor",
    focalPoint: "50% 50%",
    captions: [
      { role: "writer", label: "Yazar oluşturur" },
      { role: "editor", label: "Editörler geliştirir" },
      { role: "publisher", label: "Okur ve yayınevi keşfeder" },
    ],
  },
  sections: [
    { id: "surec", label: "Süreç" },
    { id: "roller", label: "Roller" },
    { id: "gorunurluk", label: "Görünürlük" },
    { id: "guncel-durum", label: "Güncel durum" },
  ],
  promise: {
    role: "writer",
    title: "Bir fikri; okur, editör ve yayınevi keşfine bağlayan tek eser yolculuğu.",
    body: [
      "İlkOku, yeni bir eserin yalnızca bir dosya olarak beklemesi yerine gelişen bir yolculuğa dönüşmesini sağlar. Yazar eserini oluşturur, hazır olduğunda yayımlar; okur yayımlanmış hikâyelerle buluşur, editör metne profesyonel ikinci bakış kazandırır ve yetkili yayınevi hesapları uygun eserleri değerlendirebilir.",
      "Aynı eser; yazar, okur, editör ve yayınevi için farklı bir değer üretir. İlkOku bu rolleri tek yerde buluştururken taslak, yayın, okuma, editör incelemesi, Eser Pasaportu ve kurumsal değerlendirme adımlarını birbirine karıştırmadan ilerletir.",
    ],
  },
};

export const definition = {
  eyebrow: "Platformun temeli",
  title: "Eser yalnız son hâliyle değil, yolculuğuyla değer kazanır.",
  body: [
    "İlkOku, eseri yalnızca son hâliyle sergileyen bir vitrin değil; yazıldığı andan yayımlandığı ve değerlendirildiği ana kadar gelişimini destekleyen dijital yazar platformudur. Yazar bölüm bölüm çalışabilir, eserini kendi kararıyla yayımlayabilir ve okurdan gelen gerçek etkileşimleri gelişim sinyali olarak görebilir.",
    "Profesyonel değerlendirme isteyen yazar için editör incelemesi ayrı bir katmandır. Eserin oluşum ve revizyon izi Eser Pasaportu ile kayıt altına alınırken, uygun eserler yetkili yayınevi hesaplarının değerlendirme alanına girebilir. Böylece yazma, okuma, değerlendirme ve profesyonel keşif tek bir eser yolculuğunda buluşur.",
  ],
  aside: {
    role: "reader",
    title: "Aynı eser, dört farklı değer",
    text: "Yazar geliştirir, okur keşfeder, editör güçlendirir, yayınevi yeni yeteneği fark eder.",
  },
} as const;

export const quickStart = {
  title: "İlkOku'ya nasıl başlanır?",
  steps: [
    "Yazar: Yazar hesabını oluştur, eserine başlık ve tür belirle, ilk bölümünü taslak olarak kaydet. Eserin ne zaman yayımlanacağına sen karar verirsin.",
    "Okur: Okur hesabıyla katıl. Eserler arasında gezin, beğendiğini aç ve okumaya başla; kaldığın yer hesabında durur.",
    "Editör: Editör hesabını ve uygun profilini oluştur. Yetkin kapsamında açılan inceleme görevlerinde, belirli bir eser sürümü için gerekçeli değerlendirme hazırlayabilirsin.",
    "Yayınevi: Yayınevi rolüyle başvur. Kurumsal erişim yetkisi verildiğinde, değerlendirmeye açılmış uygun eserleri kendi ölçütlerinle inceleyebilirsin.",
  ],
  links: [
    { label: "Yazar olarak başla", href: "/kayit?rol=writer" },
    { label: "Okur olarak başla", href: "/kayit?rol=reader" },
    { label: "Editör olarak başla", href: "/kayit?rol=editor" },
    { label: "Yayınevi olarak başla", href: "/kayit?rol=publisher" },
  ],
} as const;

export const journey = {
  id: "surec",
  eyebrow: "Fikirden keşfe tek akış",
  title: "Eser İlkOku'da nasıl ilerler?",
  text: "Her adım bir öncekini büyütür; eser yazıldıkça, okundukça ve değerlendirildikçe yeni keşif fırsatları oluşur.",
} as const;

export type JourneyStep = {
  role: RoleName;
  title: string;
  body: readonly string[];
  /** Yalnız Eser Pasaportu adımında: kartın altındaki kayıt çizgisi. */
  trail?: readonly string[];
};

export const journeySteps: readonly JourneyStep[] = [
  {
    role: "writer",
    title: "Yazar eser kaydını oluşturur",
    body: [
      "Her yolculuk bir fikirle başlar. Yazar başlık, tür ve tanıtım bilgilerini belirleyerek eser kaydını açar; ilk bölümünü kendi çalışma alanında geliştirmeye başlar.",
      "Bu aşamadaki eser taslaktır. Yazar bölümlerini kaydedebilir, düzenleyebilir ve anlatısını kendi temposunda büyütebilir. Taslağını yalnız kendisi görür; eser, yazar hazır olduğunu söyleyene kadar kimseye açılmaz.",
    ],
  },
  {
    role: "writer",
    title: "Yazar eserini yayımlar",
    body: [
      "Yazar eserin okurla buluşmaya hazır olduğuna karar verdiğinde yayın akışını kullanır. Yaş sınıfı ve yayın bilgileri tamamsa eserin herkese açık sayfası oluşur.",
      "Bu sayfa kapak, başlık, tür, tanıtım, yazar adı ve sınıflandırma gibi eser hakkında karar vermeyi sağlayan bilgileri içerir. Bölümleri okumak için üye olmak gerekir; ücretli bölümler satın alınınca açılır.",
    ],
  },
  {
    role: "reader",
    title: "Eser okurla buluşur",
    body: [
      "Yayımlanmış ve herkese açık bir eserin sayfası üye olmadan görüntülenebilir. Okur; eserler, yazarlar ve türler arasında gezinir, bir bölümü okumak istediğinde ücretsiz üye olur ya da giriş yapar.",
      "Beğeni, favori, takip ve yorum gibi etkileşimler üye okurlar üzerinden yazar için eserin nasıl karşılık bulduğunu gösteren gerçek sinyaller üretir. Okur yalnız tüketen kişi değil; yeni bir eserin gelişim halkalarından biridir.",
    ],
  },
  {
    role: "editor",
    title: "Yazar editör incelemesi talep edebilir",
    body: [
      "Yazar metnine profesyonel bir ikinci bakış istediğinde ayrıca editör inceleme talebi oluşturabilir. İnceleme, eserin belirli bir sürümü üzerinden ilerler; böylece hangi metnin değerlendirildiği daha sonra da anlaşılabilir.",
      "Talep uygun editörlerin çalışma havuzuna girer ve editoryal süreç, okur etkileşimlerinden bağımsız profesyonel bir değerlendirme katmanı olarak başlar.",
    ],
  },
  {
    role: "editor",
    title: "Birinci editör bağımsız değerlendirme yapar",
    body: [
      "Birinci editör görevi aldığında inceleme kendisine kilitlenir. Editör; yapı, anlatım, tutarlılık, dil, tempo, karakter, tür beklentisi ve hedef okur gibi alanlarda metinden izlenebilen örneklerle gerekçeli görüş oluşturur.",
      "Amaç yazarı başka birine dönüştürmek değil, metnin güçlü ve geliştirmeye açık yönlerini görünür kılmaktır. Böylece yazar yalnız genel bir yorum değil, uygulanabilir profesyonel bir değerlendirme elde eder.",
    ],
  },
  {
    role: "editor",
    title: "İkinci editör bağımsız ikinci değerlendirmeyi tamamlar",
    body: [
      "İlk rapor tamamlandığında eser ikinci editör aşamasına geçer. İkinci editör kendi değerlendirmesini bağımsız biçimde oluşturur; ilk görüş ikinci raporu yönlendirecek şekilde önceden açılmaz.",
      "İki editörün aynı sonuca ulaşması gerekmez. Farklı ama gerekçeli iki bakış, yazarın eserine tek bir kişinin penceresinden değil daha geniş bir açıdan bakmasını sağlar.",
    ],
  },
  {
    role: "editor",
    title: "Yazar sonucu değerlendirir ve eserini geliştirir",
    body: [
      "İncelemeler tamamlandığında yazar raporları kendi yaratıcı hedefiyle birlikte değerlendirir. Tekrarlanan sorunları görebilir, yeni çözüm seçenekleri deneyebilir veya bilinçli bir yaratıcı tercihini koruyabilir.",
      "Editör görüşü eserin direksiyonunu yazardan almaz. Asıl değer, yazarın metnine daha fazla veri ve daha güçlü bir bakışla geri dönebilmesidir.",
    ],
  },
  {
    role: "writer",
    title: "Eser Pasaportu gelişim sürecini görünür kılar",
    body: [
      "Eser Pasaportu; eserin İlkOku'da hangi hesap tarafından ve ne zaman oluşturulduğunu, bölüm, sürüm, revizyon ve inceleme adımlarının nasıl ilerlediğini zaman damgalı kayıtlarla bir araya getirir.",
      "Bu sayede eser yalnız son dosyasıyla değil, gelişim iziyle de değerlendirilebilir. Pasaport erişimi ile özel tam metin erişimi ayrı tutulur; gelişim kaydı görünürlük yetkisini kendiliğinden genişletmez.",
    ],
    trail: ["Oluşturma", "Sürümler", "İnceleme"],
  },
  {
    role: "publisher",
    title: "Uygun eser yayınevi değerlendirmesine girebilir",
    body: [
      "Yetkili yayınevi hesapları, kendilerine açık eser ve yazar sinyallerini kendi kurumsal ölçütleriyle değerlendirebilir. Bu profesyonel alan, herkese açık bir katalogla aynı şey değildir ve erişim rol ile yetki kurallarına bağlıdır.",
      "İlkOku'nun burada ürettiği değer, yazarı ve eseri doğru profesyonel değerlendirme ortamına taşımaktır. Olası yayın veya ticari ilişki ise yayınevi ile yazarın daha sonra vereceği bağımsız kararlarla ilerler.",
    ],
  },
];

export const roles = {
  id: "roller",
  eyebrow: "Dört rol, tek eser yolculuğu",
  title: "Roller ne yapar?",
  text: "Her rol aynı esere farklı bir değer katar; keşif, okuma, değerlendirme ve yayın dünyası aynı ekosistemde buluşur.",
  items: [
    {
      role: "writer",
      name: "Yazar",
      duties: [
        "Eserini ve bölümlerini kendi çalışma alanında oluşturur.",
        "Ne zaman yayımlanacağına karar verir.",
        "Okur etkileşimlerini gelişim sinyali olarak kullanır.",
        "İsterse profesyonel editör incelemesi talep eder.",
        "Editör raporlarını değerlendirerek eserini geliştirebilir.",
        "Yaratıcı kararını ve eser üzerindeki haklarını korur.",
      ],
    },
    {
      role: "reader",
      name: "Okur",
      duties: [
        "Üyelik veya giriş sonrasında kendisine açık yayımlanmış bölümleri okur.",
        "Herkese açık bir eser vitrini paylaşıldığında eser bilgilerini inceleyebilir.",
        "Beğeni, favori, takip ve yorumlarla esere gerçek okur sinyali kazandırır.",
        "Yeni bir yazarın ilk okurlarından biri olabilir.",
      ],
    },
    {
      role: "editor",
      name: "Editör",
      duties: [
        "Uygun inceleme görevlerini çalışma havuzundan alır.",
        "Belirli eser ve sürüm üzerinde bağımsız değerlendirme üretir.",
        "Görüşünü somut örnek ve gerekçelerle destekler.",
        "Yazarın özgün sesini ve yaratıcı kararını koruyan profesyonel ikinci bakış sunar.",
        "Görev kapsamındaki gizliliği ve mesleki bağımsızlığı gözetir.",
      ],
    },
    {
      role: "publisher",
      name: "Yayınevi",
      duties: [
        "Yetkisi kapsamında uygun eser ve yazarları değerlendirir.",
        "Kendi editoryal ölçütlerine göre ilgi alanını daraltır.",
        "Kendisine açık gelişim ve değerlendirme sinyallerini inceleyebilir.",
        "Yeni yetenekleri platform içindeki kurumsal akış üzerinden fark edebilir.",
        "Yayın ve ticari kararını kendi kurumsal süreci içinde verir.",
      ],
    },
  ],
} as const;

export const visibility = {
  id: "gorunurluk",
  eyebrow: "Doğru bilgi, doğru anda",
  title: "Kim neyi görebilir?",
  text: "Yayımlanan eserleri herkes görür; taslaklar, raporlar ve özel bilgiler yalnız ilgili kişilere açılır.",
  table: {
    columns: ["Bilgi", "Ziyaretçi / Okur", "Yetkili editör", "Yetkili yayınevi", "Yazar"],
    rows: [
      ["Yayımlanmış eserin sayfası", "Uygun eserde evet", "Evet", "Evet", "Evet"],
      [
        "Yayımlanmış bölüm metni",
        "Üyelik / giriş ve erişim kuralına göre",
        "Görevine göre",
        "Yetkisine göre",
        "Evet",
      ],
      ["Yayımlanmamış taslak", "Hayır", "İnceleme yetkisine göre", "Hayır", "Evet"],
      ["Eser Pasaportu", "Özeti görür", "Yetkisine göre", "Yetkisine göre", "Evet"],
      ["Editör raporu", "Hayır", "Süreç ve aşamaya göre", "Açık izin varsa", "Evet"],
      ["Özel iletişim bilgileri", "Hayır", "Hayır", "Otomatik olarak hayır", "Evet"],
      [
        "Sürüm ve teknik işlem geçmişi",
        "Hayır",
        "Yetkisine göre",
        "Özet veya yetkisine göre",
        "Evet",
      ],
    ],
  },
  note: "Bu ayrım erişimi zorlaştırmak için değil, her rolün doğru bilgiyle doğru anda buluşmasını sağlamak içindir. Herkese açık bilgiler ile taslaklar, bölüm metinleri ve özel bilgiler birbirinden ayrı tutulur.",
} as const;

export const rights = {
  title: "Eserin hakları kimde kalır?",
  body: [
    "Eser üzerindeki fikrî haklar yazarda kalır. İlkOku'ya eser yüklemek veya platformda yayımlamak, hakların kendiliğinden İlkOku'ya, editöre ya da bir yayınevine devredildiği anlamına gelmez.",
    "Platformun amacı yazarın eserini görünür kılmak, gelişim yolculuğunu desteklemek ve doğru değerlendirme ortamını oluşturmaktır. Hak devri, lisans veya ticari kullanım gibi konular ancak tarafların ayrıca kabul ettiği geçerli belgelerle düzenlenebilir.",
  ],
} as const;

export const benefits = {
  title: "İlkOku sana ne kazandırır?",
  items: [
    "Eserini kendi kararınla yayımlayabileceğin kontrollü bir süreç.",
    "Yayımladığın eser için herkesle paylaşabileceğin bir sayfa.",
    "Okur etkileşimlerini eserin gelişiminde kullanabileceğin somut sinyaller.",
    "İki bağımsız editör görüşüyle metnine farklı açılardan bakma imkânı.",
    "Eser Pasaportu ile oluşum ve gelişim yolculuğunu kayıt altında tutan bir iz.",
    "Uygun eserleri yetkili yayınevi hesaplarının değerlendirmesine taşıma imkânı.",
    "Yazma, okuma ve profesyonel değerlendirmeyi birbirine bağlayan tek bir eser yolculuğu.",
  ],
  note: "İlkOku fırsat, görünürlük ve gelişim araçları sunar; bir eserin basılması, satışı veya ticari sonucu ise kullanıcıların ve bağımsız sektör aktörlerinin daha sonraki kararlarına bağlıdır.",
} as const;

export const status = {
  id: "guncel-durum",
  eyebrow: "Bugün kullanabileceğin araçlar",
  title: "İlkOku bugün neleri bir araya getiriyor?",
  tableLabel: "Özelliklerin güncel durumu",
  table: {
    columns: ["Durum", "Kapsam"],
    rows: [
      [
        "Kullanımda",
        "Eser oluşturma, taslak ve bölüm yönetimi, yayın, herkese açık eser sayfaları, eser, yazar ve tür listeleri, üyelikle okuma, okur etkileşimleri ve iki aşamalı editör inceleme akışı",
      ],
      [
        "Kontrollü erişimde",
        "Eser Pasaportu ayrıntıları, yetişkin içerik erişimi ve yetki verilen yayınevlerinin çalışma alanı",
      ],
      [
        "Kademeli geliştirmede",
        "Kurumsal paylaşım, bildirim ve diğer ileri yayınevi çalışma araçları",
      ],
    ],
  },
  note: "Henüz açılmamış bir özellik kullanımdaymış gibi gösterilmez.",
} as const;

export const start = {
  eyebrow: "Sıra sende",
  title: "Nereden başlamalısın?",
  body: [
    "Yazarsan ilk eser kaydını açıp bölüm bölüm geliştirmeye başla. Okursan ücretsiz hesabını oluşturup yayımlanmış eserlerle buluş.",
    "Editörsen değerlendirme sürecini ve Editoryal Standartlar'ı incele. Yayıneviysen kurumsal değerlendirme alanına katıl. İlkOku'da herkes aynı eserin farklı bir anında değer üretir.",
  ],
  aside: {
    title: "İlk eserinin yolculuğunu başlat.",
    text: "Taslağını oluştur; hazır olduğunda keşfe aç ve gerçek okurla buluş.",
    primary: { label: "Yazar olarak katıl", href: "/kayit?rol=writer" },
    secondary: { label: "Okur olarak katıl", href: "/kayit?rol=reader" },
  },
} as const;

export const readerSchool = {
  eyebrow: "Okudukça daha fazlasını gör.",
  title: "Okuma eğitimini kendi yolundan keşfet.",
  text: "Bir eseri yalnızca okumayı değil; anlamayı, çözümlemeyi, sorgulamayı ve kendi yorumunu oluşturmayı öğren. Okuma alışkanlığından edebi çözümlemeye, karakter analizinden eleştiri yazmaya kadar geliştirmek istediğin alanı seç.",
} as const;

export const related = {
  title: "İlkOku’da devam et",
  text: "Eğitimden sonra platformun diğer alanlarına geç.",
  items: [
    {
      href: "/kayit?rol=reader",
      title: "Okur olarak katıl",
      text: "Yeni eserleri okumaya hazır olduğunda üyelikle devam et.",
    },
    {
      href: "/yazarlar-icin",
      title: "Yazarlar İçin",
      text: "Eserini nasıl geliştirip yayımlayacağını incele.",
    },
    {
      href: "/editorler",
      title: "Editörleri incele",
      text: "Herkese açık editör profillerini ve uzmanlıklarını gör.",
    },
    {
      href: "/yardim",
      title: "Yardım Merkezi",
      text: "Hesap, roller ve platform kullanımı hakkında yanıt bul.",
    },
  ],
} as const;
