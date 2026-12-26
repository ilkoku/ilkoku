/** Hakkımızda sayfasının bütün metinleri. Paragraflarda **vurgu** kullanılabilir. */

export const about = {
  path: "/hakkimizda",
  title: "Hakkımızda",
  seoTitle: "Hakkımızda | İlkOku Dijital Yazar Platformu",
  seoDescription: "İlkOku’nun neden var olduğunu; yazar, okuyucu, editör ve yayınevini bir eserin yazım, yayın, gelişim ve profesyonel değerlendirme yolculuğunda nasıl buluşturduğunu öğrenin.",
  updatedAt: "2026-10-23",
  hero: {
    eyebrow: "Hakkımızda · İlkOku'nun hikâyesi",
    title: "Bir eserin yolculuğu",
    highlight: "ilk cümlede başlar.",
    summary: "İlkOku, bir eserin ilk cümlesinden okur geri bildirimine, bağımsız editör değerlendirmesinden yayınevi değerlendirmesine uzanan yolculukta, edebiyatın farklı seslerini aynı hikâyede buluşturur.",
    roles: ["Yazar", "Okuyucu", "Editör", "Yayınevi"],
    image: {
      src: "/about/about-hero.webp",
      alt: "Göl manzaralı çalışma odasında gözlüklü bir adam defterine yazıyor; karşısında yapay zekâyı temsil eden, belden aşağısı ışığa karışan bir kadın, aralarında İlkOku'nun kodunu ve sayfalarını gösteren ekranlar var",
    },
  },
  opening: {
    eyebrow: "İlk cümleden keşfe",
    body: [
      "İlkOku, yazarların eserlerini geliştirebildiği, okuyucularla buluşturabildiği, profesyonel editör incelemesine taşıyabildiği ve yayınevleri tarafından keşfedilebildiği dijital bir edebiyat platformudur.",
      "Amacımız yalnızca bir eserin son halini göstermek değil; eserin oluşum ve gelişim yolculuğunu daha düzenli, görünür ve izlenebilir hale getirmektir.",
    ],
  },
} as const;

export const roles = {
  eyebrow: "Dört farklı bakış, aynı eser",
  title: "Yazar · Okuyucu · Editör · Yayınevi",
  items: [
    {
      role: "writer",
      label: "Eseri başlatır",
      title: "Yazarın çalışma alanı",
      body: [
        "Yazarlar eserlerini oluşturur, bölümlerini düzenler ve hazır olduklarında platformda yayımlar. Okur geri bildirimlerini takip edebilir, çalışmalarını geliştirebilir ve isterlerse eserleri için profesyonel editör incelemesi talep edebilirler.",
        "Platformda yayımlanan bir eser, yayıneviyle yapılmış bir basım veya yayın sözleşmesi anlamına gelmez. İlkOku; eserin okuyucuyla buluştuğu, geliştiği ve profesyonel keşfe açıldığı dijital çalışma ortamını sağlar.",
      ],
      join: "Yazar olarak katıl",
    },
    {
      role: "reader",
      label: "Eserle buluşur",
      title: "Okurun katkısı",
      body: [
        "Okuyucular yayındaki eserleri keşfeder, okumaya devam eder ve kendilerine açık etkileşim araçlarıyla yazara geri bildirim verebilir. Böylece yazar, eserinin okuyucuda nasıl karşılık bulduğunu geliştirme sürecinin içinde görebilir.",
      ],
      join: "Okuyucu olarak katıl",
    },
    {
      role: "editor",
      label: "Bağımsız değerlendirir",
      title: "İki aşamalı editör incelemesi",
      body: [
        "Yazar editör incelemesi talep ettiğinde eser Genel Editör Havuzu'na girer. İlk editör görevi üzerine alır, eseri bağımsız biçimde değerlendirir ve incelemesini tamamlar. Ardından eser ikinci editör değerlendirmesine geçer; ikinci editör de bağımsız bir inceleme yapar.",
        "İki incelemenin tamamlanmasıyla yazarın kullanabileceği düzenli bir değerlendirme sonucu oluşur. Bu yapı, editoryal görüşü tek bir bakış açısına bağlı bırakmadan daha sistemli bir inceleme süreci oluşturmayı amaçlar.",
      ],
      join: "Editör olarak katıl",
    },
    {
      role: "publisher",
      label: "Keşfeder ve kendi kararını verir",
      title: "Yayınevi keşfi",
      body: [
        "Yayınevi hesapları kendilerine açık keşif alanlarında görünür eserleri ve yazarları inceleyebilir. Bu görünürlük, yayınevinin kendi editoryal ve ticari değerlendirme sürecini destekler; otomatik sözleşme, basım veya yayın taahhüdü oluşturmaz.",
      ],
      join: "Yayınevi olarak katıl",
    },
  ],
} as const;

export const passport = {
  eyebrow: "Eser Pasaportu yaklaşımı",
  title: "Bir eseri yalnızca son hâliyle görmüyoruz.",
  body: [
    "Bir eserin son hâli kadar, o hâle ulaşırken geçtiği yolculuk da değerlidir. İlk cümleden son düzeltmeye uzanan yazım süreci; yazım oturumları, revizyonlar, sürümler ve profesyonel incelemelerle birlikte eserin kendine özgü gelişim hikâyesini oluşturur.",
    "**Eser Pasaportu**, İlkOku üzerinde oluşan yazım ve revizyon geçmişini, sürüm bilgilerini ve inceleme durumunu anlaşılır bir kayıt yapısında bir araya getirmek için tasarlanmıştır. Amacı esere yapay bir başarı puanı vermek değil; eserin hangi aşamalardan geçerek geliştiğini görünür kılmaktır.",
    "Çünkü bir eserin değeri yalnızca son sayfasında değil, o sayfaya ulaşırken verilen emekte, yapılan değişikliklerde ve kazanılan yeni bakış açılarında da saklıdır. Eser Pasaportu, bu yolculuğu yalnızca **“ne oldu?”** sorusuyla değil, **“nasıl gelişti?”** sorusuyla da anlamayı mümkün kılar.",
  ],
  card: {
    label: "Eser Pasaportu",
    caption: "Süreç kaydı",
    stages: ["İlk cümle", "Revizyon", "İnceleme", "Keşif"],
  },
} as const;

export const trust = {
  eyebrow: "Güven & sınırlar",
  title: "Güvenin temeli: herkesin rolü belli.",
  body: [
    "İlkOku'da güven, büyük vaatlerden önce emeğe, bağımsızlığa ve açık sınırlara duyulan saygıyla başlar.",
    "Eserin yaratıcı kararları yazara aittir. Okuyucu, kendi deneyiminden doğan geri bildirimleriyle eserin gelişimine katkı sunar. Editör, metni bağımsız ve gerekçeli bir bakışla değerlendirir. Yayınevi ise yayın kararlarını kendi ilkeleri ve değerlendirme süreci doğrultusunda verir. Hiçbir rol diğerinin yerine geçmez.",
    "Bu sınırlar, insanları birbirinden uzaklaştırmak için değil, aynı eser etrafında güvenle buluşturmak için vardır. Çünkü her katkının değeri ve sorumluluğu açık olduğunda, bir eserin yolculuğu yalnızca daha şeffaf değil, daha anlamlı hâle gelir.",
  ],
  principles: [
    { role: "Yazar", text: "yaratıcı kontrolü korur." },
    { role: "Editör", text: "bağımsız değerlendirme yapar." },
    { role: "Yayınevi", text: "kendi kararını kendisi verir." },
  ],
} as const;

export const future = {
  eyebrow: "Bir sonraki bölüm",
  title: "Nereye gidiyoruz?",
  body: [
    "Hedefimiz, yeni bir eserin ilk cümlesi ile profesyonel yayın dünyası arasındaki mesafeyi daha anlaşılır hale getirmek. Yazarı yalnız bırakmayan, okurun katkısını görünür kılan, editörün bağımsızlığını koruyan ve yayınevinin değerlendirme sürecini daha nitelikli bağlamla destekleyen bir yapı kuruyoruz.",
    "İlkOku'nun merkezinde teknoloji değil, eser vardır. Teknoloji; eserin yolculuğunu kaydetmek, doğru kişileri doğru aşamada buluşturmak ve bu yolculuğu daha şeffaf hale getirmek için kullandığımız araçtır.",
    "Çünkü her büyük hikâye bir ilk cümleyle başlar. O ilk cümlenin doğru okura, doğru değerlendirmeye ve doğru fırsata ulaşabilmesi için İlkOku var.",
  ],
  question: "Hikâyenin hangi tarafındasın?",
  primary: { label: "Rolünü seç", href: "/#roller" },
  secondary: { label: "Nasıl çalışır?", href: "/nasil-calisir" },
} as const;

export const closing = {
  text: "Her büyük hikâye bir ilk cümleyle başlar.",
  strong: "O ilk cümlenin yolculuğu için İlkOku var.",
} as const;
