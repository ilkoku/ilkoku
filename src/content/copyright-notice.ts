/** Telif Bildirimi sayfasının bütün metinleri. */
import type { ActionPanel, AudiencePage, TopicGroup } from "@/lib/audience";

export const copyrightNotice: AudiencePage = {
  path: "/telif-bildirimi",
  title: "Telif Bildirimi",
  seoTitle: "Telif Bildirimi | İlkOku",
  seoDescription: "İlkOku Telif Bildirimi sürecini inceleyin: eser ve bağlantı tanımı, gerekli bilgiler, platform kayıtları, inceleme, geçici erişim önlemleri ve karşı açıklama.",
  updatedAt: "2026-08-26",
  showUpdatedAt: true,
  eyebrow: "Eserinin gelişim izi İlkOku'da kayıt altında",
  summary: "Eserini keşfe açarken yalnız kalma: İlkOku'da izinsiz kullanım şüphesini somut eser ve kayıt bilgileriyle iletebileceğin düzenli telif bildirim yolunu ve inceleme adımlarını öğren.",
  primary: { label: "Eserini geliştirmeye başla", href: "/yazarlar-icin" },
  secondary: { label: "Telif sürecini incele", href: "#kayit" },
  proof: [
    { strong: "Zaman damgalı", text: "gelişim izi" },
    { strong: "Somut", text: "eser bağlantısı" },
    { strong: "Haklar", text: "yazarda" },
  ],
  image: {
    src: "/trust-pages/copyright-notice.webp",
    alt: "Mor kazaklı bir yazar, mor kurdeleyle bağlanmış el yazması sayfalarını eski defterlerinin durduğu ahşap dolaba yerleştiriyor",
    focalPoint: "50% 50%",
    captions: [
      { role: "writer", label: "Gelişim izini kaydet" },
      { role: "writer", label: "Eseri somutlaştır" },
      { role: "writer", label: "Haklarını koru" },
    ],
  },
  sections: [
    { id: "kayit", label: "Kayıt" },
    { id: "inceleme", label: "İnceleme" },
    { id: "baglam", label: "Bağlam" },
    { id: "bildirim", label: "Bildirim" },
  ],
  promise: {
    role: "writer",
    title: "Eserini paylaşırken gelişim yolculuğunun iz bırakması, olası bir hak iddiasını somutlaştırmana yardımcı olur.",
    body: [
      "Bir eseri görünür kılmak yazar için heyecan verici olduğu kadar güven gerektiren bir adımdır. İlkOku'daki Telif Bildirimi yolu, size ait olduğunu düşündüğünüz bir metin, bölüm, kapak görseli veya başka korunan yaratıcı içeriğin platform üzerinde izinsiz kullanıldığına dair somut iddiayı kayıtlı bir süreç üzerinden iletmenizi sağlar.",
      "Amaç yazarı karmaşık bir başvuru yüküyle karşı karşıya bırakmak değil; hangi eserin, hangi bağlantının ve hangi hak iddiasının inceleneceğini açıkça belirleyen düzenli bir başlangıç noktası oluşturmaktır. Eser Pasaportu ve platformdaki tarihsel kayıtlar da somut olayın bağlamını anlamaya yardımcı olabilir.",
    ],
  },
};

export const topicGroups: readonly TopicGroup[] = [
  {
    id: "kayit",
    layout: "two",
    eyebrow: "Somut kayıt güçlü başlangıçtır",
    title: "Bir telif sorunu çıkarsa elinde anlaşılır bir kayıt yolu olsun.",
    text: "Eser, ilgili İlkOku bağlantısı ve hak ilişkisi aynı çerçevede toplandığında inceleme daha sağlıklı ilerler.",
    topics: [
      {
        role: "writer",
        label: "Doğru kanal",
        title: "Gerçek bir hak sorununu doğru kayıtla bildir.",
        body: [
          "Bu yol; size ait bir metnin, bölümün, kapağın veya görselin ya da başka korunan yaratıcı içeriğin İlkOku üzerinde izinsiz yayımlandığını veya başka birinin çalışması gibi sunulduğunu düşündüğünüz durumlar içindir.",
          "Benzer tema, genel fikir, üslup yakınlığı, olumsuz yorum veya editoryal görüş tek başına telif bildirimi değildir. En sağlıklı başlangıç, somut özgün eser ile somut İlkOku içeriği arasındaki ilişkiyi göstermektir.",
        ],
      },
      {
        role: "editor",
        label: "Gerekli bilgiler",
        title: "İncelemeyi mümkün kılacak kadar açık ve düzenli bilgi sun.",
        body: [
          "İncelemenin hızlı ve anlaşılır başlayabilmesi için mümkün olduğunca şu bilgileri ekleyin:",
          [
            "Adınız veya hak sahibi adına hareket ediyorsanız temsil ilişkiniz.",
            "Size geri dönüş yapılabilecek bir e-posta adresi.",
            "Hak iddia ettiğiniz eserin veya içeriğin adı ve onu ayırt etmeye yetecek kısa açıklama.",
            "İlkOku üzerinde sorunlu olduğunu düşündüğünüz eser, bölüm, profil veya görünür içerik bağlantısı.",
            "Hangi kısmın neden size ait hakla çeliştiğini açıklayan kısa ve somut anlatım.",
            "Varsa hak sahipliğinizi veya önceki yayını destekleyen, gereğinden fazla kişisel veri içermeyen belge veya bağlantılar.",
          ],
          "Uzun eserlerin tamamını yeniden göndermek gerekmez. Uyuşmazlığı anlamaya yetecek kısa karşılaştırma, bölüm veya bağlantı çoğu durumda daha kullanışlıdır.",
        ],
      },
      {
        role: "writer",
        label: "Eser bağlantısı",
        title: "Özgün eser ile ilgili İlkOku kaydını birbirine bağla.",
        body: [
          "\"Eserim kopyalandı\" gibi genel bir ifade tek başına hangi kaydın inceleneceğini göstermeyebilir. Özgün çalışmanın adı, ilk oluşturma veya yayın bağlamı ve İlkOku üzerindeki ilgili URL birlikte verildiğinde inceleme daha net başlar.",
          "İlkOku'daki eser geçmişi, yayın zamanı, görünür kayıtlar ve varsa Eser Pasaportu bilgileri olayın zaman çizgisini anlamaya yardımcı olabilir. Bu kayıtlar somut incelemenin bağlamıdır; hukuki ağırlıkları olayın niteliğine göre değişebilir.",
        ],
      },
      {
        role: "writer",
        label: "Hak ve temsil",
        title: "Hak ilişkisini anlaşılır biçimde ortaya koy.",
        body: [
          "Bildirimi hak sahibi veya hak sahibi adına hareket etmeye gerçekten yetkili kişi yapmalıdır. Başkası adına başvuruyorsanız temsil ilişkinizin niteliğini açıkça belirtmeniz yeterlidir.",
          "İlkOku kullanıcı beyanını tek başına kesin mülkiyet kararı saymaz. Tarihli yayın kaydı, sözleşme, güvenilir kaynak bağlantısı, platform içi eser geçmişi veya benzeri bilgiler iddianın anlaşılmasına yardımcı olabilir.",
        ],
      },
    ],
  },
  {
    id: "inceleme",
    layout: "wideFirst",
    tinted: true,
    eyebrow: "Kayıt temelli değerlendirme",
    title: "İddia, kayıt ve bağlam birlikte değerlendirilir.",
    text: "Amaç, İlkOku içindeki ilgili kayıtları ve erişim durumunu somut bilgi üzerinden incelemektir.",
    topics: [
      {
        role: "editor",
        label: "İnceleme",
        title: "Somut kayıtlar değerlendirmeyi hızlandırır ve netleştirir.",
        body: [
          "Bildirim ulaştığında önce ilgili İlkOku kaydının ve başvurunun anlaşılabilir olup olmadığı kontrol edilir. Gerekli bilgi eksikse ek açıklama istenebilir.",
          "Somut kayıt belirlenebiliyorsa görünür içerik, oluşturma ve yayın kayıtları, mevcut erişim sınırları ve tarafların sunduğu destekleyici bilgiler birlikte değerlendirilir. Amaç acele hüküm vermek değil, hangi kayıtların ne söylediğini anlaşılır biçimde ortaya koymaktır.",
        ],
        night: true,
      },
      {
        role: "publisher",
        label: "Görünürlük yönetimi",
        title: "Gerekli durumlarda ilgili içeriğin erişimi ayrıca değerlendirilebilir.",
        body: [
          "Açık ve acil bir risk, uygulanabilir hukuki zorunluluk veya güçlü ilk bakış verisi bulunması gibi durumlarda inceleme sürerken platform görünürlüğü hakkında geçici önlem değerlendirilebilir.",
          "Geçici erişim değişikliği nihai telif kararı değildir. İlkOku kendi kontrolündeki platform yüzeylerinde işlem yapabilir; platform dışındaki web siteleri veya üçüncü taraf kopyalar üzerinde doğrudan kontrol sahibi değildir.",
        ],
      },
    ],
  },
  {
    id: "baglam",
    layout: "three",
    eyebrow: "Adil değerlendirme için bağlam",
    title: "Karşılıklı kayıtlar değerlendirmeyi güçlendirir.",
    text: "Lisans, ortak yazarlık, temsil veya kaynak konusunda farklı bilgiler varsa her yeni kayıt olayın bağlamını daha anlaşılır hâle getirir.",
    topics: [
      {
        role: "editor",
        label: "Karşı bağlam",
        title: "Yeni bilgi, değerlendirmeye yeni bir katman ekler.",
        body: [
          "İnceleme için gerekli olduğunda hakkında bildirim bulunan kullanıcıdan eserin kaynağı, kullanım izni, ortak yazarlık, lisans veya başka ilgili bağlam hakkında açıklama istenebilir.",
          "İki tarafın sunduğu kayıtların birlikte değerlendirilmesi, yanlış anlaşılma ile gerçek hak uyuşmazlığını birbirinden ayırmaya yardımcı olur. Çelişen karmaşık iddialar gerektiğinde tarafların bağımsız hukuki yollarına taşınabilir.",
        ],
      },
      {
        role: "publisher",
        label: "Doğru kullanım",
        title: "Telif yolu, yaratıcı emeği korumak için vardır.",
        body: [
          "Telif süreci eleştiriyi susturmak, rakip eseri görünmez kılmak veya sahip olunmayan bir hak üzerinde baskı kurmak için kullanılmamalıdır.",
          "Gerçek ve somut bildirimler hem eser sahibinin hak arama yolunu hem de keşif ekosisteminin güvenilirliğini güçlendirir. Bilerek yanıltıcı başvurular ayrıca platform kuralları kapsamında değerlendirilebilir.",
        ],
        link: { label: "Topluluk Kuralları", href: "/topluluk-kurallari" },
      },
      {
        role: "writer",
        label: "Mahremiyet",
        title: "Hak iddianı somutlaştır; gereksiz kişisel veriyi paylaşma.",
        body: [
          "İnceleme için yalnız gerekli bilgiyi gönderin. Kimlik numarası, ev adresi, banka bilgisi, ilgisiz sözleşme bölümleri veya üçüncü kişilerin gereksiz özel verileri çoğu durumda gerekli değildir.",
          "Bu yaklaşım, hak arama sürecini mümkün olduğunca açık tutarken başvuru sahibinin ve diğer kullanıcıların mahremiyetini korur.",
        ],
        link: { label: "Gizlilik Politikası", href: "/yasal/gizlilik-politikasi" },
      },
    ],
  },
];

export const submit: ActionPanel = {
  id: "bildirim",
  role: "writer",
  label: "Somut eser · somut bağlantı",
  title: "İlgili eser bağlantını ekle; incelemeyi başlat.",
  body: [
    "Somut telif bildiriminizi İlkOku İletişim sayfası üzerinden veya destek@ilkoku.com adresine iletebilirsiniz. İlgili İlkOku bağlantısını ve yukarıdaki temel bilgileri eklemek incelemenin doğru kayıttan başlamasını kolaylaştırır.",
    "İlkOku'daki süreç, eser sahibinin mevzuattan doğan diğer haklarını ortadan kaldırmaz. Platformun rolü kendi kayıtlarını ve görünürlük yüzeylerini düzenli biçimde inceleyebilmek ve uygulanabilir durumlarda gerekli işlemi yapmaktır.",
  ],
  primary: { label: "Telif bildirimi gönder", href: "/iletisim" },
  secondary: { label: "destek@ilkoku.com", href: "mailto:destek@ilkoku.com" },
};

export const related = {
  eyebrow: "İlkOku içinde devam et",
  title: "Eserini güvenle geliştirmeye devam et.",
  items: [
    {
      href: "/yazarlar-icin",
      title: "Yazarlar İçin",
      text: "Eserini yazma, geliştirme ve keşfe açma yolculuğunu incele.",
    },
    {
      href: "/nasil-calisir",
      title: "Nasıl Çalışır?",
      text: "Eser Pasaportu ve gelişim kaydının platformdaki yerini gör.",
    },
    {
      href: "/topluluk-kurallari",
      title: "Topluluk Kuralları",
      text: "Özgün emeği ve sağlıklı yaratıcı etkileşimi destekleyen ilkeleri incele.",
    },
    {
      href: "/yasal/telif-hakki-politikasi",
      title: "Telif Hakkı Politikası",
      text: "Platformdaki eser ve kullanıcı içeriğine ilişkin genel telif çerçevesini incele.",
    },
  ],
} as const;
