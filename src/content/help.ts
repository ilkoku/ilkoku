/** Yardım Merkezi sayfasının bütün metinleri. */

export const help = {
  path: "/yardim",
  title: "Yardım Merkezi",
  seoTitle: "Yardım Merkezi | İlkOku",
  seoDescription: "İlkOku'da okur, yazar, editör ve yayınevi olarak doğru adıma ulaş; süreç, güven, telif ve sık sorulan sorular için yardım yollarını keşfet.",
  eyebrow: "İlkOku destek ve yönlendirme merkezi",
  heading: "Ne yapmak istiyorsun?",
  summary: "Ne yapmak istediğini seç, seni doğru sayfaya götürelim. Aklındaki soru belki aşağıda yanıtlanmıştır; bulamazsan bize yaz.",
} as const;

export const rolePaths = {
  eyebrow: "Rolünü seç",
  title: "Doğru başlangıç noktasına git",
  text: "Okur, yazar, editör ya da yayınevi: ilk adımın burada.",
  items: [
    {
      eyebrow: "Okur",
      title: "Okuyucu olarak İlkOku'ya katılmak istiyorum",
      text: "Ücretsiz hesabını aç, sevdiğin türden bir eser seç ve okumaya başla. Kaldığın yer hesabında durur.",
      href: "/kayit?rol=reader",
      action: "Okuyucu olarak katıl",
    },
    {
      eyebrow: "Yazar",
      title: "Eserimi İlkOku'ya taşımak istiyorum",
      text: "Taslak oluşturma, keşfe açma, okur geri bildirimi ve editör incelemesi yolculuğunu gör.",
      href: "/yazarlar-icin",
      action: "Yazar yolculuğunu gör",
    },
    {
      eyebrow: "Editör",
      title: "Editör olarak katkı sunmak istiyorum",
      text: "Genel Editör Havuzu, iki bağımsız görüş modeli ve profesyonel değerlendirme standardını incele.",
      href: "/editorler-icin",
      action: "Editör modelini incele",
    },
    {
      eyebrow: "Yayınevi",
      title: "Yeni yazar ve eser keşfetmek istiyorum",
      text: "Yayınevlerinin yeni eserleri nasıl bulduğunu, neleri görebildiğini ve nasıl başvurulduğunu öğren.",
      href: "/yayinevleri-icin",
      action: "Yayınevi keşfini incele",
    },
  ],
} as const;

export const supportPaths = {
  eyebrow: "Süreç ve güven",
  title: "Soruna göre doğru sayfayı aç",
  text: "Sitenin işleyişi, editörlerin çalışma ölçüleri, topluluk kuralları, yaş sınıfları ve telif için ayrı sayfalar var.",
  items: [
    {
      eyebrow: "Süreç",
      title: "İlkOku nasıl çalışır?",
      text: "Eserin fikirden keşfe, editör görüşüne ve yayınevi görünürlüğüne uzanan yolunu tek akışta gör.",
      href: "/nasil-calisir",
      action: "İncele",
    },
    {
      eyebrow: "Editoryal güven",
      title: "Editoryal Standartlar",
      text: "İki bağımsız görüşün hangi ölçütlerle üretildiğini ve yazarın yaratıcı kararının nasıl korunduğunu incele.",
      href: "/editoryal-standartlar",
      action: "İncele",
    },
    {
      eyebrow: "Güvenli keşif",
      title: "İçerik ve Yaş Politikası",
      text: "İçerik sınıflandırmasının doğru eserle doğru okur beklentisini nasıl buluşturduğunu öğren.",
      href: "/icerik-ve-yas-politikasi",
      action: "İncele",
    },
    {
      eyebrow: "Topluluk",
      title: "Topluluk Kuralları",
      text: "Yapıcı yorum, güvenli katılım ve ihlal bildirim yollarının nasıl çalıştığını gör.",
      href: "/topluluk-kurallari",
      action: "İncele",
    },
    {
      eyebrow: "Eser güveni",
      title: "Telif Bildirimi",
      text: "İzinsiz kullanım şüphesinde hangi kayıt ve bilgilerle düzenli bildirim yapabileceğini öğren.",
      href: "/telif-bildirimi",
      action: "İncele",
    },
    {
      eyebrow: "Editör keşfi",
      title: "Doğrulanmış editörleri keşfet",
      text: "Onaylı editörlerin uzmanlık türlerini ve çalışma biçimlerini incele.",
      href: "/editorler",
      action: "İncele",
    },
  ],
} as const;

/** Genel, yazar, editör ve yayınevi yanıtları canlı sitedekilerle aynıdır (23 Aralık 2026). */
export const faq = {
  eyebrow: "Sık sorulan sorular",
  title: "En çok sorulanlar",
  text: "Sorunun yanıtı burada yoksa sayfanın altından bize yazabilirsin.",
  items: [
    {
      category: "Genel",
      audience: "Herkes için",
      question: "İlkOku nedir?",
      answer: "İlkOku; yazarların eserlerini oluşturup platformda yayımlayabildiği, okuyucuların eserleri keşfedip geri bildirim verebildiği, profesyonel editör incelemelerinin yürütülebildiği ve yayınevlerinin kendilerine açık alanlarda eser ve yazarları keşfedebildiği dijital bir edebiyat platformudur. İlkOku'nun amacı, bir eserin gelişim yolculuğunu daha düzenli, görünür ve izlenebilir hale getirmektir.",
    },
    {
      category: "Okur",
      audience: "Okurlar için",
      question: "Kitapları okumak ücretli mi?",
      answer: "Üyelik ücretsizdir ve yazarın açık bıraktığı bölümleri ücretsiz okursun. Bazı yazarlar eserinin bir bölümünü satışa açar; o zaman kitabın sayfasında hangi bölümlerin kilitli olduğunu ve fiyatını görürsün.",
    },
    {
      category: "Okur",
      audience: "Okurlar için",
      question: "Üye olmadan okuyabilir miyim?",
      answer: "Kitapların sayfalarını, tanıtım yazılarını ve yazarlarını üye olmadan gezebilirsin. Bölümleri okumak, yorum yazmak ve kaldığın yeri kaydetmek için ücretsiz üye olman gerekir.",
    },
    {
      category: "Okur",
      audience: "Okurlar için",
      question: "Kaldığım yer kaydediliyor mu?",
      answer: "Evet. Okudukça yerin hesabına kaydedilir; kitabın sayfasından ya da okur alanındaki “Okumaya Devam” bölümünden kaldığın yere dönersin. Başka bir telefonda ya da bilgisayarda da aynı yerden sürer.",
    },
    {
      category: "Okur",
      audience: "Okurlar için",
      question: "Yorumumda hangi adım görünür?",
      answer: "Hesabım sayfasında bir rumuz seçtiysen yorumunda rumuzun görünür. Seçmediysen üye olurken yazdığın ad görünür. Yorumunu sonradan düzeltebilir ya da silebilirsin.",
    },
    {
      category: "Okur",
      audience: "Okurlar için",
      question: "Okurken yazıyı nasıl büyütürüm?",
      answer: "Okuma ekranında ekrana dokun ya da fareyi oynat; altta “Aa” düğmesi çıkar. Oradan yazının boyunu, satır aralığını ve sayfanın rengini değiştirirsin. Seçtiğin görünüm sonraki kitaplarda da kalır.",
    },
    {
      category: "Hesap",
      audience: "Üyeler için",
      question: "Şifremi unuttum, ne yapmalıyım?",
      answer: "Giriş sayfasındaki “Şifremi unuttum” bağlantısına bas ve e-posta adresini yaz. Gelen e-postadaki bağlantıyla yeni şifreni belirlersin.",
    },
    {
      category: "Hesap",
      audience: "Üyeler için",
      question: "Hesabımı nasıl kapatırım?",
      answer: "Hesabım sayfasının en altındaki “Hesabı kapat” bölümünden şifreni yazarak kapatırsın.",
    },
    {
      category: "Yazar",
      audience: "Yazarlar için",
      question: "Yazar eserini nasıl yayımlar?",
      answer: "Yazar hesabından eser kaydını oluşturur, bölümlerini hazırlar ve hazır olduğunda yayın akışı üzerinden eserini İlkOku'da okuyuculara açar. Platformda yayımlama, yayıneviyle yapılmış bir basım veya yayın sözleşmesi anlamına gelmez. Yazar profesyonel değerlendirme istiyorsa yayın işleminden ayrı olarak editör incelemesi talep eder.",
    },
    {
      category: "Editör",
      audience: "Editörler için",
      question: "Editör incelemesi nasıl çalışır?",
      answer: "Yazarın inceleme talebi Genel Editör Havuzu'nda görünür. İlk editör görevi üzerine aldığında birinci inceleme kilitlenir; editör eseri bağımsız biçimde değerlendirip incelemesini tamamlar. Ardından eser ikinci editör değerlendirmesine geçer ve ikinci editör bağımsız bir inceleme yapar. İki inceleme tamamlandığında yazarın kullanabileceği değerlendirme sonucu oluşur. Bu süreç yayınevi kabulü veya basım garantisi anlamına gelmez.",
    },
    {
      category: "Yayınevi",
      audience: "Yayınevleri için",
      question: "Yayınevleri İlkOku'da ne yapabilir?",
      answer: "Yayınevi hesapları kendilerine açık keşif alanlarında görünür eserleri ve yazarları inceleyebilir. Bu alan, yayınevlerinin kendi editoryal değerlendirme sürecini destekleyen bir keşif ortamıdır. Bir eserin yayınevi tarafından görüntülenmesi veya ilgi görmesi otomatik sözleşme, basım kararı ya da yayın taahhüdü oluşturmaz; olası ticari süreç tarafların kendi değerlendirme ve kararlarıyla ilerler.",
    },
  ],
} as const;

export const support = {
  eyebrow: "Doğrudan destek",
  title: "Hâlâ doğru yolu bulamadın mı?",
  text: "Hangi rolü kullandığını, hangi sayfada olduğunu ve ne yapmaya çalıştığını kısaca yazarak destek ekibine ulaşabilirsin.",
  action: "Destek ekibine yaz",
} as const;
