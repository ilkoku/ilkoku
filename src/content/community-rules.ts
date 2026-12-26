/** Topluluk Kuralları sayfasının bütün metinleri. */
import type { ActionPanel, AudiencePage, TopicGroup } from "@/lib/audience";

export const communityRules: AudiencePage = {
  path: "/topluluk-kurallari",
  title: "Topluluk Kuralları",
  seoTitle: "Topluluk Kuralları | İlkOku",
  seoDescription: "İlkOku Topluluk Kuralları'nı inceleyin: yapıcı geri bildirim, saygılı iletişim, mahremiyet, gerçek etkileşim, telif, hassas içerik ve bildirim süreci.",
  updatedAt: "2026-08-26",
  showUpdatedAt: true,
  eyebrow: "Edebiyat etrafında birlikte büyüyen topluluk",
  summary: "Yeni bir eserin etrafında yazar, okur, editör ve yayınevini buluşturan İlkOku topluluğunda; yapıcı geri bildirimin, saygılı iletişimin ve güvenilir keşif sinyallerinin nasıl korunduğunu görün.",
  primary: { label: "Okur olarak katıl", href: "/kayit?rol=reader" },
  secondary: { label: "Topluluk ilkelerini gör", href: "#geri-bildirim" },
  proof: [
    { strong: "4", text: "rol aynı toplulukta" },
    { strong: "Yapıcı", text: "geri bildirim" },
    { strong: "Gerçek", text: "keşif sinyalleri" },
  ],
  image: {
    src: "/trust-pages/community-rules.webp",
    alt: "Kitaplığın önünde yarım daire oturan yazar, editör, okur ve yayıncı; yazar elindeki sayfadan okuyor, diğerleri dinliyor, bir koltuk boş duruyor",
    focalPoint: "50% 50%",
    captions: [
      { role: "reader", label: "Birbirini dinle" },
      { role: "editor", label: "Eseri geliştir" },
      { role: "publisher", label: "Yeni sesleri keşfet" },
    ],
  },
  sections: [
    { id: "geri-bildirim", label: "Geri bildirim" },
    { id: "guven", label: "Güven" },
    { id: "kesif", label: "Keşif" },
    { id: "katki", label: "Katkı" },
  ],
  promise: {
    role: "reader",
    title: "İyi bir topluluk, yeni bir eserin cesaretle paylaşılmasını ve daha iyi geri bildirimle gelişmesini sağlar.",
    body: [
      "İlkOku'nun değeri yalnız eserlerin yayımlanmasından değil, eserlerin etrafında oluşan gerçek etkileşimden gelir. Yazar yeni bir ses arar, okur yeni bir hikâye keşfeder, editör profesyonel bakış sunar, yayınevi yeni yetenekleri fark eder. Bu dört rolün birbirine güvenebilmesi için ortak bir iletişim zemini gerekir.",
      "Topluluk kuralları bu zemini oluşturur. Amaç tartışmayı azaltmak değil; fikir ayrılığını kişisel saldırıya dönüştürmeden, yorum ve etkileşimleri eser keşfine gerçekten değer katan sinyaller hâline getirmektir.",
    ],
  },
};

export const topicGroups: readonly TopicGroup[] = [
  {
    id: "geri-bildirim",
    layout: "two",
    eyebrow: "Birlikte üretmenin değeri",
    title: "İyi geri bildirim yeni bir eserin yolunu açabilir.",
    text: "Okur yorumu, editör raporu, yazar cevabı ve yayınevi ilgisi farklı bakışlar getirir; amaç eseri ve keşfi büyütmektir.",
    topics: [
      {
        role: "reader",
        label: "Saygı",
        title: "Fikir ayrılığı, yeni bakış açılarına alan açar.",
        body: [
          "Bir eseri sevmemek, bir yoruma katılmamak veya bir editör görüşünü eleştirmek mümkündür. Güçlü bir edebiyat topluluğu farklı görüşlerden beslenir; ancak eleştiri kişiye değil metne, davranışa veya somut iş sonucuna yönelir.",
          "Hakaret, tehdit, ısrarlı rahatsız etme, şantaj veya kişiyi topluca hedef gösterme; yapıcı tartışmanın parçası değildir. Amaç herkesin aynı fikirde olması değil, farklı fikirlerin güvenli biçimde yan yana durabilmesidir.",
        ],
      },
      {
        role: "reader",
        label: "Geri bildirim",
        title: "Metne odaklanan somut yorum, yazarın gelişimine gerçek katkı verir.",
        body: [
          "Okur yorumu, bir yazarın eserinin ilk gerçek karşılıklarından biridir. Yararlı geri bildirim mümkün olduğunca somut olur: hangi bölümün etkilediği, nerede ritmin düştüğü, hangi karakterin merak uyandırdığı veya okurun neden devam etmek istediği açıkça söylenebilir.",
          "Okur yorumu ile editör incelemesi farklı değerler üretir. Okur deneyimini paylaşır; editör profesyonel değerlendirme yapar. İkisi de yazarın eserine yeni bir bakış sağlar, ancak hiçbiri tek başına kesin hüküm değildir.",
        ],
      },
    ],
  },
  {
    id: "guven",
    layout: "two",
    tinted: true,
    eyebrow: "Üretmek için güvenli alan",
    title: "Güvenli topluluk, daha cesur üretim ve keşif demektir.",
    text: "Yazar paylaşırken, okur yorum yaparken, editör değerlendirirken ve yayınevi keşfederken ortak güven zemini korunur.",
    topics: [
      {
        role: "publisher",
        label: "Güven",
        title: "İnsanları değil fikirleri ve metni tartış.",
        body: [
          "Bir kişiye veya gruba kimliği, kökeni, inancı, cinsiyeti, engelliliği veya benzeri kişisel özelliği üzerinden aşağılayıcı ya da şiddeti teşvik eden saldırılar kabul edilmez.",
          "Edebî bir metindeki karakter veya anlatıcı dili ile kullanıcıların birbirine yönelttiği gerçek davranış ayrıdır. Açık topluluk alanlarında gerçek kişi güvenliği korunur.",
        ],
        night: true,
      },
      {
        role: "writer",
        label: "Mahremiyet",
        title: "Yaratıcı paylaşımın yanında kişisel alan da korunur.",
        body: [
          "Başka bir kullanıcının açıkça paylaşmadığı telefon, adres, özel e-posta, kimlik bilgisi, özel yazışma veya sözleşme içeriği yayımlanmamalıdır.",
          "Bir anlaşmazlıkta dahi yalnız gerekli bilgi paylaşılmalıdır. Bu yaklaşım yazar, okur, editör ve yayınevinin platformda iletişim kurarken kişisel alanını korur.",
        ],
      },
    ],
  },
  {
    id: "kesif",
    layout: "two",
    compact: true,
    eyebrow: "Keşfin değeri gerçek etkileşimden gelir",
    title: "Gerçek etkileşim, gerçek keşif üretir.",
    text: "Okur ilgisi, yorumlar ve diğer topluluk sinyalleri doğal olduğunda yeni eser ve yazarların keşfine anlamlı katkı sağlar.",
    topics: [
      {
        role: "reader",
        title: "Keşif sinyalleri gerçek kalsın",
        body: [
          "Keşif ancak sinyaller gerçek olduğunda anlamlıdır. Sahte hesaplarla beğeni, yorum, takip veya görünürlük üretmek; kullanıcıları karşılıklı oy vermeye zorlamak veya aynı tanıtım mesajını tekrar tekrar göndermek eser keşfinin güvenilirliğini bozar.",
          "İlkOku, okur ilgisinin ve topluluk etkileşiminin mümkün olduğunca gerçek davranışı yansıtmasını hedefler. Böylece yazar aldığı sinyali, yayınevi de gördüğü ilgiyi daha anlamlı yorumlayabilir.",
        ],
      },
      {
        role: "writer",
        title: "Özgün emeği koru",
        body: [
          "Başkasına ait eser, bölüm, kapak görseli veya önemli yaratıcı unsur izin olmadan kendi çalışması gibi sunulmamalıdır. Eleştiri veya kısa alıntı ihtiyacı, eserin tamamını yeniden yayımlama hakkı vermez.",
          "Somut telif iddiaları, ilgili eser bağlantısı ve gerekli bilgilerle Telif Bildirimi sürecine yönlendirilir. Böylece topluluk tartışması ile hak iddiası birbirine karıştırılmaz.",
        ],
        link: { label: "Telif Bildirimi", href: "/telif-bildirimi" },
      },
      {
        role: "reader",
        title: "Okura doğru bağlamı ver",
        body: [
          "Topluluk alanları, eserin yaş sınıfını aşmak için kullanılmaz. Yorum, profil veya açık bağlantı açıklamalarında yoğun cinsel içerik, grafik şiddet veya rahatsız edici ayrıntılar yeniden yayımlanmamalıdır.",
          "Eser sınıflandırması okura doğru beklenti verir; topluluk alanı ise farklı yaş ve hassasiyet düzeyindeki kullanıcıların birlikte bulunabildiği daha geniş yüzeydir.",
        ],
        link: { label: "İçerik ve Yaş Politikası", href: "/icerik-ve-yas-politikasi" },
      },
      {
        role: "editor",
        title: "Rolünü açık tut",
        body: [
          "Yazar, okur, editör ve yayınevi farklı rollerle aynı ekosistemde bulunur. Bir editör profesyonel görüş üretir, yayınevi kendi kurumsal değerlendirmesini yapar, yazar yaratıcı kararını korur ve okur kendi deneyimini paylaşır.",
          "Rolün açık olması güven üretir. Kullanıcılar kendilerini İlkOku adına karar veren kişi, başka bir kullanıcı veya yetkisi bulunmayan bir kurum temsilcisi gibi sunmamalıdır.",
        ],
      },
    ],
  },
];

export const report: ActionPanel = {
  id: "katki",
  role: "editor",
  label: "Topluluğun kalitesine katkı",
  title: "Bir sorun gördüğünde somut bilgiyle topluluğun kalitesine katkı ver.",
  body: [
    "Somut bir topluluk sorunu görüldüğünde ilgili profil, eser veya görünür içerik bağlantısı ile gerekli en az bilgi İlkOku İletişim kanalından paylaşılabilir.",
    "Bildirim, güvenli topluluk alanını korumak için kayıtlı bir inceleme başlangıcıdır. Bağlam, tekrar durumu, kullanıcı güvenliğine etkisi ve mevcut kayıtlar birlikte değerlendirilir; gerekli durumda içerik veya erişim hakkında uygun işlem uygulanabilir.",
  ],
  primary: { label: "Bildirim gönder", href: "/iletisim" },
};

export const appeal = {
  role: "editor",
  note: "Bağlam adil değerlendirmeyi güçlendirir.",
  label: "Ek bilgi",
  title: "İlgili kayda yeni bağlam ekleyerek değerlendirmeyi daha sağlıklı hâle getir.",
  body: [
    "Bir içerik veya hesap işleminin bağlamının yanlış anlaşıldığını düşünüyorsanız aynı kayıtla bağlantılı açıklama sunabilirsiniz. Bağlam, edebiyat ve topluluk etkileşimlerinde önemlidir; tek bir cümle bütün olayı her zaman açıklamaz.",
    "Amaç otomatik ceza üretmek değil, gerçek etkileşimi ve güvenilir keşif ortamını koruyan tutarlı bir topluluk standardı oluşturmaktır.",
  ],
} as const;

export const related = {
  eyebrow: "İlkOku içinde devam et",
  title: "Topluluktan keşfe devam et.",
  items: [
    {
      href: "/kayit?rol=reader",
      title: "Okur olarak katıl",
      text: "Yeni hikâyeleri okumaya hazır olduğunda üyelikle devam et.",
    },
    {
      href: "/yazarlar-icin",
      title: "Yazarlar İçin",
      text: "Eser yolculuğunu ve yazar araçlarını incele.",
    },
    {
      href: "/editoryal-standartlar",
      title: "Editoryal Standartlar",
      text: "Profesyonel geri bildirimin nasıl değer ürettiğini incele.",
    },
    {
      href: "/nasil-calisir",
      title: "Nasıl Çalışır?",
      text: "Yazar, okur, editör ve yayınevini aynı eser etrafında buluşturan akışı gör.",
    },
  ],
} as const;
