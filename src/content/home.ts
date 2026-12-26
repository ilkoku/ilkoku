/** Ana sayfanın bütün metinleri. Tasarıma dokunmadan buradan düzenlenir. */

export const hero = {
  eyebrow: "Yazarları, okurları, editörleri ve yayınevlerini buluşturan dijital platform",
  lines: ["İlk cümle,", "ilk okurun,", "ilk adımın."],
  description:
    "Eserini yaz, okurlarla geliştir, profesyonel editör incelemesine taşı ve yayınevleri tarafından keşfedilmeye aç.",
  primary: { label: "Eserini Yazmaya Başla", href: "/kayit?rol=writer" },
  secondary: { label: "Eserleri Keşfet", href: "/eserler" },
  image: {
    src: "/home/sana-ayrilan-yer.webp",
    alt: "Aynı masada bir editör, ilk sayfasını okuruna uzatan bir yazar ve bir yayıncı; önlerinde İlkOku yazı ekranı açık bir bilgisayar ve boş bir sandalye",
    focalPoint: "50% 65%",
  },
  proof: ["Sürüm geçmişi", "Editör incelemesi", "Yayınevi keşfi"],
} as const;

export const history = {
  eyebrow: "Hikâyenin yolculuğu",
  title: "Her şey bir “ilk” ile başlar.",
  text: [
    "Binlerce yıldır birileri ilk cümleyi yazıyor. Birileri ona yeniden bakıyor.",
    "Birileri ona inanıyor. Ve bazı hikâyeler başladıkları yerden çok daha uzağa gidiyor.",
  ],
  eras: [
    {
      period: "MÖ 23. yüzyıl – Yaz",
      title: "Enheduanna",
      lead: "Bir yazar, adını eserinin yanında bıraktı.",
      body: "Binlerce yıl geçti. Adı hâlâ okunuyor.",
      image: "/home/enheduanna.webp",
      alt: "Enheduanna'yı betimleyen görsel: pencere ışığında oturan bir kadın, elindeki kil tablete kamış kalemle çivi yazısı yazıyor",
    },
    {
      period: "MÖ 3. yüzyıl – Düzenle",
      title: "Zenodotos",
      lead: "Homeros metinlerini karşılaştırdı, düzenledi ve okura hazırladı.",
      body: "Bir metnin güvenilir biçimde aktarılması, dikkatli bir ikinci bakışla başladı.",
      image: "/home/zenodotos.webp",
      alt: "Zenodotos'u betimleyen görsel: rulolarla dolu rafların önünde bir adam, masada açık iki papirüsü karşılaştırıyor",
    },
    {
      period: "1534 – Yayınla",
      title: "Cambridge University Press",
      lead: "Bir eserin dünyaya ulaşması için birilerinin ona inanması gerekiyordu.",
      body: "Yazarın sözü, dünyanın yankısı oldu.",
      image: "/home/cambridge.webp",
      alt: "16. yüzyıl matbaasını betimleyen görsel: önlüklü bir basımcı, ahşap baskı makinesinin yanında yeni basılmış sayfayı inceliyor",
    },
    {
      period: "1896 – Perdeye taşı",
      title: "Hikâye perdeye çıktı.",
      lead: "Hikâyeler artık yalnızca okunmuyordu, izlenmeye de başlandı.",
      body: "Bir eser, yaşadığı yerde kalmak zorunda değildi.",
      image: "/home/cinema.webp",
      alt: "İlk sinema gösterimlerini betimleyen görsel: salondaki izleyiciler, perdeye yansıyan treni hayranlıkla izliyor",
    },
  ],
  now: {
    image: {
      src: "/home/sira-sende-gece.webp",
      alt: "Yıldızlı bir gecede pencerenin önünde, lamba ışığında ahşap bir çalışma masası: boş yazı sayfası açık bir bilgisayar, notlar alınmış bir defter ve sahibini bekleyen boş bir sandalye",
    },
    eyebrow: "202∞ – Şimdi sıra sende.",
    title: ["Bugünün ilk cümlesi,", "yarının kitabı olabilir."],
    steps: [
      "Bir okur onu ilk kez keşfedebilir.",
      "Bir editör onu geliştirebilir.",
      "Bir yayınevi ona inanabilir.",
      "Ve bir gün o hikâye başladığından çok daha uzağa gidebilir.",
    ],
    question: "Seninki neden sıradaki hikâye olmasın?",
    closing: "Her şey bir “ilk” ile başlar.",
  },
} as const;

const icons = {
  writer: "/icons/roles/writer-embedded.svg",
  reader: "/icons/roles/reader-role-v2.webp",
  editor: "/icons/roles/editor-role-v2.webp",
  publisher: "/icons/roles/publisher-embedded.svg",
} as const;

export const roles = {
  eyebrow: "Topluluğa katıl",
  title: "İlkOku’ya nasıl katılmak istiyorsun?",
  text: "Rolünü seç; kayıt akışını sana uygun şekilde başlatalım.",
  items: [
    {
      title: "Yazar",
      description: "Eserini bölüm bölüm oluştur, okur geri bildirimiyle geliştir ve profesyonel incelemeye taşı.",
      highlights: ["Bölüm bazlı yayın", "Eser Pasaportu"],
      cta: "Yazar Ol",
      href: "/kayit?rol=writer",
      icon: icons.writer,
    },
    {
      title: "Okuyucu",
      description: "Yeni eserler keşfet, okumaya devam et, favorilerini oluştur ve yazara görüşünü ilet.",
      highlights: ["Yeni eser keşfi", "Bölüm yorumları"],
      cta: "Okuyucu Ol",
      href: "/kayit?rol=reader",
      icon: icons.reader,
    },
    {
      title: "Editör",
      description: "Eserleri bağımsız biçimde incele, profesyonel rapor hazırla ve yazara yol göster.",
      highlights: ["Bağımsız inceleme", "Profesyonel rapor"],
      cta: "Editör Başvurusu",
      href: "/kayit?rol=editor",
      icon: icons.editor,
    },
    {
      title: "Yayınevi",
      description: "Görünür eserleri ve yazarları keşfet, ilgilendiğin çalışmaları takip alanında topla.",
      highlights: ["Eser ve yazar keşfi", "Kurumsal takip"],
      cta: "Yayınevi Başvurusu",
      href: "/kayit?rol=publisher",
      icon: icons.publisher,
    },
  ],
} as const;

export const writingSchool = {
  eyebrow: "Yazarlık Okulu",
  title: "Yazmayı türüne göre öğren.",
  text: "Yedi ana kategoride türe özel yazarlık rehberleri: roman ve öyküden şiire, senaryodan tez yazımına.",
  guidesTitle: "Öne çıkan rehberler",
  guides: [
    { label: "Roman nasıl yazılır?", href: "/yazarlar-icin/kurgu/roman" },
    { label: "Öykü nasıl yazılır?", href: "/yazarlar-icin/kurgu/oyku" },
    { label: "Fantastik nasıl yazılır?", href: "/yazarlar-icin/kurgu/fantastik" },
    { label: "Bilim kurgu nasıl yazılır?", href: "/yazarlar-icin/kurgu/bilim-kurgu" },
    { label: "Distopya nasıl yazılır?", href: "/yazarlar-icin/kurgu/distopya" },
    { label: "Dedektif öyküsü ve romanı nasıl yazılır?", href: "/yazarlar-icin/kurgu/dedektif" },
    { label: "Şiir nasıl yazılır?", href: "/yazarlar-icin/edebiyat/siir" },
    { label: "Tez nasıl yazılır?", href: "/yazarlar-icin/akademik/tez" },
    { label: "Novella nasıl yazılır?", href: "/yazarlar-icin/kurgu/novella" },
    { label: "Makale nasıl yazılır?", href: "/yazarlar-icin/akademik/makale" },
    { label: "Grafik roman nasıl yazılır?", href: "/yazarlar-icin/cizgi-anlati/grafik-roman" },
  ],
} as const;

export const passport = {
  eyebrow: "Eserin dijital izi",
  title: "Bir eserin yalnızca sonucunu değil, oluşum sürecini de görün.",
  text: "Eser Pasaportu; yazım oturumlarını, revizyonları, sürüm geçmişini ve profesyonel inceleme durumunu tek bir kayıt altında birleştirir.",
  action: { label: "Rolünü Seç", href: "#roller" },
  points: [
    "Platform üzerinde oluşan yazım ve revizyon geçmişi",
    "Bölüm ve sürüm hareketlerinin düzenli kaydı",
    "Profesyonel editör inceleme durumu",
    "Yayınevi keşif ve takip görünürlüğü",
  ],
  numbers: [
    { value: 41, label: "Yazım oturumu" },
    { value: 19, label: "Revizyon" },
    { value: 7, label: "Sürüm" },
  ],
  timeline: [
    { label: "Platform üzerinde yazıldı", status: "Kayıtlı süreç" },
    { label: "Profesyonel inceleme", status: "Tamamlandı" },
    { label: "Yayınevi görünürlüğü", status: "Keşfe açık" },
  ],
} as const;

export const benefits = {
  eyebrow: "Güven, kayıt ve keşif",
  title: "Neden İlkOku?",
  items: [
    {
      title: "Kayıtlı Eser Süreci",
      text: "Yazım oturumları, revizyonlar ve sürüm geçmişi eser süreci boyunca kayıt altında tutulur.",
      icon: icons.writer,
    },
    {
      title: "Yetkili Erişim",
      text: "Eserler, platformdaki rol ve erişim kuralları kapsamında ilgili kullanıcılara gösterilir.",
      icon: icons.reader,
    },
    {
      title: "Profesyonel Editör İncelemesi",
      text: "Yazarlar eserleri için profesyonel editör değerlendirmesi talep edebilir.",
      icon: icons.editor,
    },
    {
      title: "Okur Geri Bildirimi",
      text: "Bölüm yorumları ve okur görüşleri, yazarın çalışma alanında düzenli biçimde toplanır.",
      icon: icons.reader,
    },
    {
      title: "Yayınevi Keşfi",
      text: "Yayınevi hesapları, görünür eserleri ve yazarları platform içinde keşfedebilir.",
      icon: icons.publisher,
    },
    {
      title: "Eser Pasaportu",
      text: "Eserin yazım geçmişi, inceleme durumu ve doğrulama bilgileri tek yerde görüntülenir.",
      icon: icons.writer,
    },
  ],
} as const;

/** Magzter iş ortağı reklamı. Görseller sitenin kendisindedir; `pixel` yalnız pazarlama izninden sonra yüklenir. */
export const partner = {
  isVisible: true,
  eyebrow: "Okurlar için",
  title: "Magzter GOLD – 7 Günlük Ücretsiz Deneme",
  alt: "Magzter dergi ve gazete okuma kampanyası",
  text: {
    label: "5.000'den fazla dergi, gazete ve seçilmiş premium içeriğe ücretsiz sınırsız erişim elde edin",
    href: "https://www.jdoqocy.com/click-101886825-13973461",
    pixel: "https://www.tqlkg.com/image-101886825-13973461",
  },
  creatives: [
    {
      screen: "desktop",
      href: "https://www.dpbolvw.net/click-101886825-13992555",
      src: "/partner/magzter-728x90.webp",
      width: 728,
      height: 90,
    },
    {
      screen: "mobile",
      href: "https://www.jdoqocy.com/click-101886825-13992112",
      src: "/partner/magzter-300x250.webp",
      width: 300,
      height: 250,
    },
  ],
} as const;
