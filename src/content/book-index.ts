import type { InsightName } from "@/lib/book-index/insights";

/** Kitap Endeksi sayfalarının bütün metinleri. */

export const indexRoot = "/en-cok-satanlar";

type Explainer = { eyebrow: string; title: string; text: readonly string[] };

export const mainViews = [
  { href: indexRoot, label: "En Çok Satanlar" },
  { href: `${indexRoot}/turkiye`, label: "Türkiye" },
  { href: "/yeni-cikanlar", label: "Yeni Çıkanlar" },
  { href: `${indexRoot}/dunya`, label: "Dünya" },
] as const;

export const overview = {
  path: indexRoot,
  title: "Kitap Endeksi: Türkiye, Dünya ve Trendler",
  seoDescription:
    "Türkiye ve dünya kitap listelerini, yeni çıkanları ve trendleri keşfedin. İlkOku kaynak sıralamalarını gösterir; satış adedi veya pazar payı hesaplamaz.",
  eyebrow: "İlkOku Kitap Endeksi",
  text: "İlkOku Kitap Endeksi, farklı kitap satış kanallarının yayımladığı listeleri tek merkezde keşfetmen için bir araya getirir. Bu sayfa genel başlangıç noktasıdır; ülke listeleri, yeni yayınlar ve sıralama hareketleri kendi görünümlerinde ayrıntılı olarak sunulur.",
  cards: [
    {
      href: `${indexRoot}/turkiye`,
      label: "Türkiye Çok Satan Listeleri",
      title: "Türkiye’deki kaynak listelerini karşılaştır",
      text: "Yerel kitap satış kanallarının yayımladığı sıralamaları incele.",
    },
    {
      href: "/yeni-cikanlar",
      label: "Yeni Çıkanlar",
      title: "Yeni çıkan kitapları keşfet",
      text: "Yeni yayın ve yeni liste kayıtlarını çok satan sıralamalarından ayrı incele.",
    },
    {
      href: `${indexRoot}/dunya`,
      label: "Dünya Genelinde",
      title: "Dünyadaki listeleri incele",
      text: "Farklı ülkelerdeki kaynakların yayımladığı uluslararası listelere geç.",
    },
  ],
  preview: {
    eyebrow: "Türkiye",
    title: "Güncel ilk 3 sıra",
    text: "Kitap satış kanallarının 1., 2. ve 3. sıralarındaki kitapları incele. Aynı kitap aynı sırada birden fazla kitap satış kanalında yer alıyorsa kitap satış kanalı adları tek satırda birlikte gösterilir.",
    link: { href: `${indexRoot}/turkiye`, label: "Tüm sıralamayı gör →" },
  },
  explainers: [
    {
      eyebrow: "Başlangıç rehberi",
      title: "Aradığın bilgiye göre doğru görünümü seç",
      text: [
        "Türkiye görünümü, yerel kitap satış kanallarının listelerini yan yana değerlendirmen içindir. Dünya görünümü, uluslararası kaynakların kendi listelerine odaklanır. Yeni Çıkanlar sayfası ise yeni yayın ve yeni giriş kayıtlarını ayrı bir akışta gösterir.",
        "Trend analizleri farklı sorulara cevap verir: yeni girenler listeye ilk kez eklenenleri, yükselenler önceki gözleme göre sıra kazananları, birden fazla listede olanlar farklı kaynaklarda birlikte görünenleri, uzun süredir çok satanlar ise tarihsel gözlem aralığı bulunan kitapları öne çıkarır.",
      ],
    },
    {
      eyebrow: "Veri kapsamı",
      title: "Bu endeks neyi gösterir, neyi göstermez?",
      text: [
        "Endeks, kaynakların yayımladığı kitap listelerinde görünen kitapları ve bu listelerdeki konumlarını gösterir. Toplam satış adedi, ciro, pazar payı veya bütün satış noktalarını kapsayan eksiksiz bir piyasa ölçümü sunmaz.",
        "Bir kitabın listede görünmemesi, satış yapmadığı anlamına gelmez; yalnızca incelenen kaynağın yayımladığı listede yer almadığını gösterir. Kaynaklar farklı zamanlarda güncellenebildiği için her görünümdeki son veri tarihini karşılaştırmanın parçası olarak değerlendirmek gerekir.",
      ],
    },
  ] satisfies Explainer[],
} as const;

export const turkey = {
  path: `${indexRoot}/turkiye`,
  title: "Türkiye'de En Çok Satan Kitaplar",
  seoDescription:
    "Türkiye'deki çok satan kitapların satış kanallarına göre sıralamasını inceleyin; kaynakları ve kitapların listedeki konumlarını karşılaştırın.",
  eyebrow: "İlkOku Kitap Endeksi · Türkiye",
  text: "Türkiye'deki farklı kitap satış kanallarının çok satan listelerini tek tabloda gösterir. Her kitap satış kanalının verdiği sıra numarası değiştirilmeden korunur.",
  list: {
    eyebrow: "Kitap satış kanalı listeleri",
    title: "Çok Satan Kitaplar Sıralaması",
    text: "Hangi kitap satış kanalının hangi kitabı hangi sıraya koyduğunu görebilirsin.",
  },
  explainer: {
    eyebrow: "Metodoloji",
    title: "Bu tablo neyi gösterir?",
    text: [
      "Tablo, kitap satış kanallarının kendi çok satan sıralamalarını gösterir. İlkOku kitap satış kanallarının sıra numarasını değiştirmez.",
      "Aynı eser aynı sırada birden fazla kitap satış kanalında görünüyorsa kanal adları aynı satırda birlikte yazılır; eser farklı bir kitap satış kanalında farklı sıradaysa ayrı bir satır olarak yeniden görünür.",
    ],
  } satisfies Explainer,
} as const;

export const world = {
  path: `${indexRoot}/dunya`,
  title: "Dünyada Çok Satan Kitaplar",
  seoDescription:
    "Amazon ABD ve UK, IBS İtalya, Rakuten Books Japonya, Kyobo Güney Kore ve Readings Avustralya çok satan listelerini ilgili kitap satış kanallarının kendi sıralamalarıyla inceleyin.",
  eyebrow: "İlkOku Kitap Endeksi · Dünya",
  text: "Farklı ülkelerdeki doğrulanmış çok satan kitap listelerini kitap satış kanalı bazında gösteriyoruz. Her kitap satış kanalının kendi sıra numarası ve kendi yayın dönemi korunur; İlkOku ülkeler arasında ortak bir dünya sırası veya bileşik puan üretmez.",
  list: {
    eyebrow: "Ülkeler ve kitap satış kanalları",
    title: "Dünya Çok Satan Kitaplar Sıralaması",
    text: "Tüm ülke listeleri tek tabloda birleştirilir. Aynı sıra numarasındaki kitaplar aynı blokta gösterilir; sıra numarası yalnız bloğun ilk satırında yazılır. Kitap adının yanında parantez içinde Türkçe karşılığı gösterilir. Türkiye'deki kitap satış kanallarında doğrulanmış bir yayın adı varsa o ad kullanılır; yoksa yalnızca başlığın Türkçe anlamı verilir. Türkçe anlamı resmî yayın adı olarak değerlendirilmez. Her kitap satış kanalının kendi sırası korunur.",
  },
  /** Yazar adı bulunmayan satırların açıklaması; bazı kanallar yazarı hiç yayımlamaz. */
  missingAuthor: "Yazar bilgisi doğrulanmadı",
  authorNotPublished: "Yazar bilgisi kitap satış kanalında yer almıyor",
  sourcesWithoutAuthors: ["Rakuten Books Japonya"] as string[],
  explainer: {
    eyebrow: "Metodoloji",
    title: "Dünya çok satan listeleri nasıl gösteriliyor?",
    text: [
      "Amazon ABD, Amazon UK, Amazon Fransa, Amazon İspanya, Amazon Kanada, Amazon Brezilya, IBS İtalya, Rakuten Books Japonya, Kyobo Güney Kore, Readings Avustralya, De Bestseller 60 Hollanda, Kirjakauppaliitto Finlandiya, Publizon Pubhub Danimarka, Svenska Förläggareföreningen İsveç, ABC Cultural / GfK-NIQ İspanya, The Globe and Mail Kanada ve SPIEGEL Almanya listeleri tek tabloda birlikte gösterilir. Danimarka satırları Publizon'un haftalık e-kitap Top 10 listesini, İsveç satırları Svenska Förläggareföreningen'in haftalık kurgu Top 5 listesini, İspanya satırları ABC Cultural'ın GfK-NIQ verisine dayalı haftalık kurgu Top 10 listesini, Kanada satırları The Globe and Mail'in haftalık Hardcover Fiction Top 10 listesini, Almanya satırları SPIEGEL'in haftalık kurgu hardcover listesini temsil eder. Aynı sıra numarasındaki kayıtlar aynı blokta gruplanır; günlük, haftalık, aylık veya güncel dönem bilgileri ilgili kitap satış kanalının yayımladığı biçimde korunur.",
      "Bu sayfa ülkeler arası satış adetlerini karşılaştırmaz ve tek bir dünya satış sırası oluşturmaz. Soldaki sıra, her kitap satış kanalının kendi yayımladığı sıra numarasını temsil eder; aynı sıradaki farklı ülke kayıtları birlikte gösterilir.",
    ],
  } satisfies Explainer,
} as const;

export const newReleases = {
  path: "/yeni-cikanlar",
  title: "Yeni Çıkan Kitaplar",
  seoTitle: "Yeni Çıkan Kitaplar | İlkOku Kitap Endeksi",
  seoDescription:
    "Türkiye'deki kitap satış kanallarının kendi yeni çıkan ve yeni gelen listelerinde yer verdiği kitapları karşılaştırın.",
  eyebrow: "İlkOku Kitap Endeksi · Yeni Çıkanlar",
  text: "Türkiye'deki kitap satış kanallarının kendi “yeni çıkan” ve “yeni gelen” listelerinde yer verdiği kitapları tek yerde gösteriyoruz. İlkOku bu kitaplara yeni bir sıra veya puan vermez.",
  list: {
    eyebrow: "Türkiye",
    title: "Kitap satış kanallarındaki yeni çıkan kitaplar",
    text: "Kayıtlar kitap satış kanallarının kendi yeni çıkanlar listelerindeki konuma göre gösterilir. Tüm kitap satış kanalları görünümünde önce 1., sonra 2., sonra 3. konumdaki kayıtlar gelir; eşit konumlarda kitap satış kanalı adı yalnız sabit gösterim sırası için kullanılır. Bir kitap satış kanalı seçildiğinde o kanalın kendi liste sırası korunur. Bu değer satış sırası değildir ve kitap satış kanalları arasında ortak bir İlkOku sıralaması oluşturmaz.",
  },
  explainer: {
    eyebrow: "Metodoloji",
    title: "“Yeni çıkan” nasıl belirleniyor?",
    text: [
      "Bir kitap yalnızca kitap satış kanalı onu kendi yeni çıkan, yeni gelen veya eşdeğer native listesinde gösteriyorsa bu sayfaya alınır. İlkOku katalog eklenme tarihinden tahmin üreterek kitaba “yeni” etiketi vermez.",
      "Aynı kitap farklı kitap satış kanallarında doğrulanmış biçimde eşleşmişse kitap satış kanalları aynı kayıtta birlikte gösterilebilir. Emin olunmayan eşleşmeler birleştirilmez.",
    ],
  } satisfies Explainer,
} as const;

export type InsightPage = {
  slug: string;
  insight: InsightName;
  name: string;
  title: string;
  seoTitle: string;
  text: string;
  /** Soldaki sıranın neye göre verildiği. */
  order: string;
  note?: string;
};

export const insightPages: readonly InsightPage[] = [
  {
    slug: "cok-satanlara-yeni-girenler",
    insight: "newEntries",
    name: "Çok Satanlara Yeni Girenler",
    title: "Çok Satanlara Yeni Giren Kitaplar",
    seoTitle: "Çok Satanlara Yeni Giren Kitaplar",
    text: "Önceki güncellemede listelerde olmayan, bu güncellemede çok satanlara giren kitapları ve hangi kitap satış kanalında yer aldıklarını incele.",
    order: "Soldaki sıra satış sırası değildir. Önce kitabın kaç kitap satış kanalının çok satan listesine yeni girdiğine, eşitlikte yeni girişler içindeki en iyi konuma, ardından kitabın toplam güncel kitap satış kanalı görünürlüğüne göre bu analiz sırası oluşturulur.",
  },
  {
    slug: "cok-satanlarda-yukselenler",
    insight: "risers",
    name: "Çok Satanlarda Yükselenler",
    title: "Çok Satan Listelerinde Yükselen Kitaplar",
    seoTitle: "Çok Satanlarda Yükselen Kitaplar",
    text: "Kitap satış kanalı listelerinde önceki başarılı veri güncellemesine göre sırası yükselen kitapları, toplam sıra kazanımı ve kitap satış kanalı sayısıyla incele.",
    order: "Soldaki sıra satış sırası değildir. Önce daha fazla kitap satış kanalında yükselen kitaplar, eşitlikte bu kanallardaki toplam sıra kazanımı, ardından en iyi güncel liste konumu dikkate alınarak bu analiz sırası oluşturulur.",
  },
  {
    slug: "birden-fazla-listede-cok-satanlar",
    insight: "everywhere",
    name: "Birden Fazla Listede Çok Satanlar",
    title: "Birden Fazla Listede Çok Satan Kitaplar",
    seoTitle: "Birden Fazla Listede Çok Satan Kitaplar",
    text: "Aynı anda en az üç kitap satış kanalında görünen çok satan kitapları karşılaştır.",
    order: "Soldaki sıra satış sırası değildir. Önce daha fazla kitap satış kanalının çok satan listesinde görünen kitaplar, eşitlikte bu listelerdeki en iyi gerçek sıra, son eşitlikte kitap adı dikkate alınarak bu analiz sırası oluşturulur.",
  },
  {
    slug: "uzun-suredir-cok-satanlar",
    insight: "longSellers",
    name: "Uzun Süredir Çok Satanlar",
    title: "Uzun Süredir Çok Satan Kitaplar",
    seoTitle: "Uzun Süredir Çok Satan Kitaplar",
    text: "Çok satan listelerinde ilk ve son doğrulanmış gözlemi arasındaki süre en uzun olan kitapları tarihsel gözlem aralığıyla incele.",
    order: "Soldaki sıra satış sırası değildir. Önce ilk ve son doğrulanmış gözlem arasındaki süre, eşitlikte daha fazla kitap satış kanalında görünme, ardından toplam doğrulanmış gözlem sayısı; son eşitlikte kitap adı kullanılarak bu analiz sırası oluşturulur. Bu süre kesintisiz listede kalma süresi değildir.",
    note: "Buradaki süre ilk ve son doğrulanmış gözlem arasındaki tarihsel aralıktır; kitabın kesintisiz biçimde çok satan listesinde kaldığını göstermez.",
  },
];

export const insightPath = (page: InsightPage) => `${indexRoot}/${page.slug}`;

export const insightMethod = [
  "Bu görünüm satış adedi açıklamaz. Kitap satış kanallarının önceki güncellemeleriyle bugünkü listeleri karşılaştırılarak hazırlanır.",
  "Aynı kitap satış kanalı bir kitap için birden fazla kez sayılmaz.",
];
