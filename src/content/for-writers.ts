/** Yazarlar İçin sayfasının bütün metinleri. */
import type { ActionPanel, AudiencePage, TopicGroup } from "@/lib/audience";

export const forWriters: AudiencePage = {
  path: "/yazarlar-icin",
  title: "Yazarlar İçin",
  seoTitle: "Yazarlar İçin | Eser Yazma ve Yayınlama | İlkOku",
  seoDescription:
    "İlkOku'da eser ve bölüm oluşturma, yayınlama, okur geri bildirimi, iki aşamalı editör incelemesi, Eser Pasaportu ve yayınevi süreçlerini inceleyin.",
  updatedAt: "2026-09-08",
  eyebrow: "Fikrini görünür bir eser yolculuğuna dönüştür",
  summary:
    "Eserini bölüm bölüm geliştir, hazır olduğunda yayımla, okur geri bildirimleriyle güçlendir, iki bağımsız editör görüşü al ve yayınevi değerlendirmesine taşı.",
  primary: { label: "Yazar olarak başla", href: "/kayit?rol=writer" },
  secondary: { label: "Yazarların ilklerini gör", href: "#yazar-ilkleri" },
  proof: [
    { strong: "Keşif", text: "okurla başlar" },
    { strong: "2", text: "bağımsız editör görüşü" },
    { strong: "Haklar", text: "yazarda" },
  ],
  image: {
    src: "/trust-pages/for-writers.webp",
    alt: "Ahşap masasında, dizüstü bilgisayarında, İlkOku yazı ekranının daktilosunda kitabını yazan genç bir kadın; topuzunu kurşun kalem tutuyor, yanında notlarla dolu defteri açık",
    focalPoint: "72% 50%",
    captions: [
      { role: "writer", label: "Yaz" },
      { role: "reader", label: "Okurla buluş" },
      { role: "publisher", label: "Keşfedil" },
    ],
  },
  sections: [
    { id: "yazar-yolculugu", label: "Yazma" },
    { id: "geri-bildirim", label: "Geri bildirim" },
    { id: "eser-pasaportu", label: "Pasaport" },
    { id: "haklar", label: "Haklar" },
  ],
  promise: {
    role: "writer",
    title: "Direksiyon sende kalır.",
    body: [
      "Ne zaman yayımlayacağına, hangi geri bildirimi kullanacağına ve eserini nasıl geliştireceğine sen karar verirsin. İlkOku bu kararların etrafına okur, editör ve yayınevi süreçlerini bağlar.",
    ],
  },
};

export const writerFirsts = {
  eyebrow: "Hikâyenin yolculuğu · Yazarların ilkleri",
  title: "Her şey bir “ilk” ile başlar. Yazarlar bunu binlerce yıldır kanıtlıyor.",
  text: "Bugün klasik, tür veya dönüm noktası dediğimiz eserlerin hiçbiri yazılmadan önce ortada değildi. Bir yazar ilk cümleyi kurdu, kendi sesine güvendi ve edebiyatın sınırı biraz daha genişledi.",
  now: {
    eyebrow: "202∞ · Şimdi sıra sende",
    title: "Sıradaki “ilk” henüz yazılmadı.",
    text: "Belki ilk tamamladığın roman, ilk kez kurduğun bir dünya, ilk kez senin sesinle anlatılan bir karakter ya da yıllardır aklında taşıdığın o hikâye. Edebiyat tarihi geriye dönüp baktığımızda “ilk”leri gösterir; yazarken ise her biri yalnızca cesaret edilmiş bir başlangıçtır.",
  },
  // Kapaklar canlı sitedeki dış kaynaklardan gelir; açılmayan kapağın yerinde boş kâğıt zemini kalır.
  writers: [
    {
      period: "MÖ yaklaşık 2300",
      name: "Enheduanna",
      first: "Adını tarihe bırakan ilk bilinen yazar.",
      body: "Ur'da yaşayan şair ve yüksek rahibe Enheduanna, adıyla ilişkilendirilebilen metinleri sayesinde dünya edebiyatının bilinen en eski isimli yazarı kabul ediliyor. Binlerce yıl önce kendi sesini metnin içine koyması, bugün hâlâ kim olduğunu ve ne yazdığını konuşabilmemizi sağlıyor.",
      takeaway: "Bir yazının ilk gücü, yazarının kendi cümlesine sahip çıkmasıdır.",
      cover: "https://upload.wikimedia.org/wikipedia/commons/3/3d/Enheduanna%2C_daughter_of_Sargon_of_Akkad.jpg",
    },
    {
      period: "11. yüzyılın başı",
      name: "Murasaki Shikibu",
      first: "Romanın sınırlarını değiştiren bir ilk.",
      body: "Murasaki Shikibu'nun Genji'nin Hikâyesi adlı eseri, dünyanın ilk romanı olarak sıkça kabul ediliyor. Elli dört bölümlük anlatı; karakterlerin duygularını, ilişkilerini ve yıllar içindeki değişimini olağanüstü bir ayrıntıyla izleyerek kurmacanın ne kadar geniş bir dünya kurabileceğini gösterdi.",
      takeaway: "Yeni bir anlatı biçimi bazen önce tek bir yazarın onu sonuna kadar kurma cesaretidir.",
      cover: "https://tile.loc.gov/image-services/iiif/service%3Aasian%3Aasianscd%3A2004551302v6%3A0001/full/pct%3A100/0/default.jpg",
    },
    {
      period: "1818",
      name: "Mary Shelley",
      first: "Bilimkurguya kapı açan genç bir yazar.",
      body: "Frankenstein yayımlandığında Mary Shelley henüz 20 yaşındaydı. Eser bugün geniş biçimde ilk bilimkurgu romanı kabul ediliyor; bilimin imkânlarını, insanın sorumluluğunu ve yaratmanın bedelini aynı hikâyede buluşturarak sonraki kuşakların yazacağı yepyeni bir alan açtı.",
      takeaway: "Bazen bir tür, bir yazarın 'böyle bir hikâye neden olmasın?' sorusuyla başlar.",
      cover: "https://upload.wikimedia.org/wikipedia/commons/3/35/Frankenstein_1818_edition_title_page.jpg",
    },
    {
      period: "1901",
      name: "Mehmet Rauf",
      first: "Türk romanında insanın iç dünyasına açılan yeni bir kapı.",
      body: "Mehmet Rauf'un Eylül'ü, Türk edebiyatının ilk psikolojik romanı kabul edilir. Roman, dış olaylardan çok karakterlerin tereddütlerini, duygusal çatışmalarını ve iç dünyalarını merkeze alarak anlatının yalnızca 'ne oldu?' sorusundan ibaret olmadığını gösterdi.",
      takeaway: "Yeni olan her zaman konu değildir; bazen insanın içine daha önce bakılmadığı kadar derin bakmaktır.",
      cover: "https://upload.wikimedia.org/wikipedia/commons/b/bd/Eyl%C3%BCl_kapak.png",
    },
    {
      period: "1909",
      name: "Selma Lagerlöf",
      first: "Nobel Edebiyat Ödülü'nü alan ilk kadın yazar.",
      body: "Öğretmenlik yaparken yazmaya başlayan Selma Lagerlöf, 1909'da Nobel Edebiyat Ödülü'nü alan ilk kadın oldu. Kendi coğrafyasının halk anlatılarını, efsanelerini ve güçlü hayal dünyasını edebiyata taşıyarak yerel bir sesin dünyanın ortak okuma hafızasına girebileceğini gösterdi.",
      takeaway: "Bir hikâyenin doğduğu yer küçük olabilir; ulaşabileceği yer olmak zorunda değildir.",
      cover: "https://upload.wikimedia.org/wikipedia/commons/1/11/G%C3%B6sta_Berlings_saga_book_cover_1919.jpg",
    },
    {
      period: "1993",
      name: "Toni Morrison",
      first: "Nobel Edebiyat Ödülü'nü alan ilk Afrikalı Amerikalı kadın.",
      body: "Toni Morrison, 1993'te Nobel Edebiyat Ödülü'nü alan ilk Afrikalı Amerikalı kadın oldu. Romanlarında uzun süre edebiyatın kenarında bırakılmış deneyimleri merkeze taşıdı; hafıza, kimlik, baskı ve aidiyet üzerine kurduğu anlatılarla kimin hikâyesinin 'büyük edebiyat' sayılabileceğine dair alanı genişletti.",
      takeaway: "Sana fazla kişisel veya fazla görünmez gelen bir deneyim, tam da yazılması gereken hikâye olabilir.",
      cover: "https://covers.openlibrary.org/b/isbn/9780394535975-L.jpg?default=false",
    },
    {
      period: "2006",
      name: "Orhan Pamuk",
      first: "Nobel Edebiyat Ödülü'nü alan ilk Türk yazar.",
      body: "Orhan Pamuk, 2006'da Nobel Edebiyat Ödülü'nü alan ilk Türk yazar oldu. İstanbul'u, hafızayı, kimliği ve Doğu ile Batı arasındaki gerilimi kendi anlatı dünyası içinde evrensel bir edebiyat diline dönüştürdü.",
      takeaway: "Bir yazarın başladığı şehir, hikâyesinin sınırı olmak zorunda değildir.",
      cover: "https://iletisim.com.tr/Images/UserFiles/Images/Spot/120918165335.jpg",
    },
  ],
} as const;

export const topicGroups: readonly TopicGroup[] = [
  {
    id: "yazar-yolculugu",
    layout: "three",
    eyebrow: "Yazar çalışma alanı",
    title: "Yaz, geliştir, hazır olduğunda keşfe aç.",
    text: "Taslağını kendi temponda büyüt; eserin okurla ne zaman buluşacağına sen karar ver.",
    topics: [
      {
        role: "writer",
        title: "Bölüm bölüm geliştir; hazır olmadan görünür olmak zorunda değilsin.",
        body: [
          "Yeni eser kaydını başlık, tür ve tanıtım bilgileriyle aç; ilk bölümünü kendi çalışma alanında yazmaya başla. Eser başlangıçta taslaktır ve sen yayımlamadan herkese açık hâle gelmez.",
          "Bölümlerini kaydedebilir, düzenleyebilir ve anlatı geliştikçe yeni bölümler ekleyebilirsin. Böylece eser tek seferde yüklenen son dosya olmaktan çıkar; gelişen bir çalışma sürecine dönüşür.",
        ],
      },
      {
        role: "reader",
        title: "Eserini doğru okur beklentisiyle buluştur.",
        body: [
          "Eserini doğru okurla buluşturmanın ilk adımlarından biri yaş sınıfı ve içerik uyarılarını doğru seçmektir. Okur, okumaya başlamadan önce eserin genel yoğunluğu hakkında bilgi sahibi olur.",
          "Sınıflandırma eser geliştikçe güncellenebilir. 18+ eserler de yayımlanabilir; ancak anonim ziyaretçilere ve arama motoru keşif yüzeylerine gösterilmez. Erişim, yaş doğrulaması yapılmış ve 18+ içerik için ayrıca açık onay vermiş yetişkin üyelerle sınırlandırılır.",
        ],
        link: { href: "/icerik-ve-yas-politikasi", label: "İçerik ve Yaş Politikası" },
      },
      {
        role: "writer",
        title: "Keşfe ne zaman çıkacağına sen karar ver.",
        body: [
          "Kaydetmek yayınlamak değildir. Bölümlerini uzun süre taslakta geliştirebilirsin; eserinin okurla buluşmaya hazır olduğuna sen karar verebilirsin.",
          "Yayın koşulları tamamlandığında uygun eser için herkese açık bir eser vitrini oluşabilir. Kapak, başlık, tür, tanıtım ve yazar adı bu vitrinde gösterilir; bölüm metinlerini okumak ise üyelik, giriş ve ilgili erişim kuralları kapsamında ilerler.",
        ],
      },
    ],
  },
  {
    id: "geri-bildirim",
    layout: "two",
    tinted: true,
    eyebrow: "İki farklı gelişim sinyali",
    title: "Gerçek okur tepkisiyle profesyonel editör görüşünü birlikte kullan.",
    text: "Okur eserin nasıl karşılık bulduğunu gösterir; editör ise metnine daha derin ve bağımsız profesyonel bakış kazandırır.",
    topics: [
      {
        role: "reader",
        label: "Okur",
        title: "İlk okurlarının hangi noktada bağ kurduğunu gör.",
        body: [
          "Üyeler yayımlanmış eserlerde beğeni, favori, takip ve yorum gibi etkileşimlerle gerçek okuma sinyalleri üretir. Bu sinyaller hangi eserin merak uyandırdığını, hangi bölümün konuşulduğunu ve okurun nerede bağ kurduğunu görmene yardımcı olabilir.",
          "Her yorum bir editör raporu değildir ve her görüşü uygulamak zorunda değilsin. Değeri, eserinin gerçek okurla karşılaşmasından doğan yeni bir bakış sunmasıdır.",
        ],
      },
      {
        role: "editor",
        label: "Editör",
        title: "Metnine iki bağımsız profesyonel bakış ekle.",
        body: [
          "Metnine daha derin ve profesyonel bir ikinci bakış istediğinde editör incelemesi talep edebilirsin. İnceleme belirli eser sürümü üzerinden başlar ve iki bağımsız editör aşamasında ilerler.",
          "Birinci editör kendi raporunu tamamlar; ardından ikinci editör ilk görüş tarafından yönlendirilmeden bağımsız değerlendirme yapar. Böylece eser tek bir profesyonel bakışa bağlı kalmaz.",
        ],
        link: { href: "/editoryal-standartlar", label: "Editoryal Standartlar" },
        night: true,
      },
    ],
    closing: {
      role: "writer",
      label: "Yaratıcı karar",
      title: "İki görüşü değerlendir; yaratıcı karar sende kalsın.",
      body: [
        "İki rapor sana eserin güçlü ve geliştirmeye açık yönlerine farklı açılardan bakma imkânı verir. Yapı, anlatım, karakter, tempo, dil veya hedef okur konusunda tekrar eden noktaları daha net görebilirsin.",
        "Editör önerileri emir değildir. Hangi önerinin eserin için doğru olduğuna sen karar verirsin; yaratıcı sesin ve nihai metin tercihin sende kalır.",
      ],
    },
  },
  {
    id: "eser-pasaportu",
    layout: "wideFirst",
    eyebrow: "Gelişim geçmişi",
    title: "Eserinin yalnız son hâli değil, gelişim yolculuğu da iz bıraksın.",
    text: "Eser Pasaportu oluşturma, bölüm, revizyon ve inceleme adımlarını zaman çizgisinde bir araya getirir.",
    topics: [
      {
        role: "writer",
        label: "Eser Pasaportu",
        title: "Oluşturma, bölüm, revizyon ve inceleme izi aynı gelişim çizgisinde.",
        body: [
          "Eser Pasaportu, eserin İlkOku'da ne zaman oluşturulduğunu ve bölüm, sürüm, revizyon ile inceleme adımlarının nasıl ilerlediğini zaman damgalı kayıtlarla bir araya getirir.",
          "Bu sayede eser yalnız son hâliyle değil, gelişim yolculuğuyla da iz bırakır. Pasaport özel metni herkese açmaz; kayıt ve içerik erişimi ayrı yetkilerle korunur.",
        ],
        night: true,
      },
      {
        role: "publisher",
        label: "Yayınevi keşfi",
        title: "Eserini yeni yazar arayan yayınevlerinin keşif alanına taşı.",
        body: [
          "Uygun eserler, yetkili yayınevi hesaplarının yeni yazar ve eser değerlendirdiği keşif alanlarında görünür olabilir. Bu, eserinin yalnız okur tarafından değil sektör profesyonelleri tarafından da fark edilmesi için yeni bir kapı açar.",
          "İlkOku'nun rolü eseri doğru değerlendirme ortamına taşımaktır. Yayınevinin ilgilenmesi, sonraki profesyonel görüşmenin veya ticari kararların başlangıcı olabilir; yayın kararı ve olası anlaşma tarafların ayrıca vereceği kararlardır.",
        ],
      },
    ],
  },
  {
    id: "haklar",
    layout: "two",
    tinted: true,
    eyebrow: "Yaratıcı kontrol ve güven",
    title: "Eserini görünür kılarken haklarını ve yaratıcı kararını koru.",
    text: "İlkOku görünürlük ve gelişim fırsatı oluşturur; eser üzerindeki yaratıcı karar ve hak sahipliği sende kalır.",
    topics: [
      {
        role: "writer",
        label: "Haklar",
        title: "Hakların sende kalırken eserini yeni okurlara aç.",
        body: [
          "Eserini İlkOku'ya yüklemek veya yayımlamak fikrî haklarını kendiliğinden platforma, editöre ya da yayınevine devretmez. Yaratıcı karar ve eser üzerindeki haklar yazarda kalır.",
          "Eserinin İlkOku'daki oluşturma ve gelişim izi, yolculuğunun kayıtlı olmasına yardımcı olur. Somut bir izinsiz kullanım şüphesinde Telif Bildirimi yolu kullanılabilir.",
        ],
        link: { href: "/telif-bildirimi", label: "Telif Bildirimi" },
      },
      {
        role: "writer",
        label: "Gerçekçi beklenti",
        title: "Fırsat alanını büyüt; sonuçları vaat yerine gerçek keşif üzerinden değerlendir.",
        body: [
          "İlkOku sana görünürlük, gelişim ve keşif için araçlar sunar; bir sonucun yerine geçmez. Basım, satış veya ticari başarı yayınevi, okur ve piyasa gibi bağımsız unsurların kararlarına bağlıdır.",
          "Bunu doğru beklenti olarak düşün: İlkOku'nun değeri \"seni kesin yayımlarız\" demek değil; eserini daha düzenli, daha görünür ve profesyonel değerlendirmeye daha hazır bir yolculuğa taşımaktır.",
        ],
      },
    ],
  },
];

export const start: ActionPanel = {
  role: "writer",
  label: "İlk eserine başla",
  title: "İlk eser kaydını oluştur ve yolculuğunu başlat.",
  body: [
    "Yazar hesabınla ilk eser kaydını aç. Taslağını geliştir, hazır olduğunda okurla buluş; ne zaman yayımlayacağına kendi temponla karar ver.",
  ],
  primary: { label: "Yazar hesabı oluştur", href: "/kayit?rol=writer" },
  secondary: { label: "Zaten hesabım var", href: "/giris" },
};

export const directory = {
  eyebrow: "Eğitim",
  title: "Yazmak istediğin alanı seç, türüne özel eğitime geç.",
  text: "İlkOku Yazarlık Okulu'nda her ana kategori, kendi eser türlerine ve yazarlık mantığına açılır.",
} as const;
