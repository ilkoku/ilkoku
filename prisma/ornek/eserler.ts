/**
 * Deneme veritabanı için örnek eserler. Gerçek kişi ve eser içermez;
 * hepsinin adı "Örnek Eser" diye başlar, yazarı "Örnek Yazar"dır.
 */
export type SampleChapter = { title: string; paragraphs: string[]; draft?: boolean };

export type SampleWork = {
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  genre: string;
  contentRating: "all_ages" | "teen_13" | "adult_18";
  /** Yazar "Yayınla" dediğinde oluşan kitap düzeni (önsöz, içindekiler, sayfalar) da kurulsun mu? */
  book: boolean;
  /** Editör havuzunda inceleme beklesin mi? */
  wantsReview?: boolean;
  preface?: string[];
  chapters: SampleChapter[];
};

export const sampleWorks: SampleWork[] = [
  {
    slug: "ornek-rihtimdaki-fener",
    title: "Örnek Eser: Rıhtımdaki Fener",
    subtitle: "Okuma ekranını denemek için yazıldı",
    description:
      "Deneme amaçlı örnek eser. Küçük bir sahil kasabasında her akşam aynı feneri yakan Nermin'in, bir gün fenerin kendiliğinden yandığını görmesiyle başlayan kısa bir hikâye.",
    genre: "Roman",
    contentRating: "all_ages",
    book: true,
    wantsReview: true,
    preface: [
      "Bu metin, okuma ekranını denemek için hazırlanmış örnek bir eserdir. İçindeki kişiler, yerler ve olaylar gerçek değildir.",
      "Sayfaları çevir, yazı boyutunu değiştir, bölümler arasında gez ve sonuna kadar oku. Kaldığın yer hesabına kaydedilir.",
    ],
    chapters: [
      {
        title: "Fener",
        paragraphs: [
          "Nermin her akşam saat yediye on kala evden çıkardı. Kapıyı iki kere kilitler, anahtarı paltosunun sol cebine koyar, sonra rıhtıma inen dar yokuşta adımlarını sayarak yürürdü. Yüz kırk iki adım. Yağmurda yüz elli, çünkü yağmurda daha küçük adım atılırdı.",
          "Rıhtımın ucundaki fener, kasabanın en eski eşyasıydı. Denize bakan camı bir kere, içeriye bakan camı üç kere değişmişti. Elektrik geldiğinde belediye onu sökmek istemiş, balıkçılar karşı çıkmıştı. Sonunda anlaşmaya varılmıştı: Fener kalacak, ama yakacak birini kasaba bulacaktı.",
          "O birisi önce Nermin'in dedesi olmuştu, sonra annesi. On yedi yıldır da Nermin'di.",
          "Dedesi fenerin camını silerken, “Işığı gemiler için yaktığını sanma,” derdi. “Gemilerin haritası var. Sen ışığı, bakacak bir yere ihtiyacı olanlar için yakıyorsun.” Nermin çocukken bu cümlenin ne demek olduğunu anlamaz, yine de başını sallardı. Dedesi başını sallayan çocukları severdi.",
          "O akşam yokuşun yarısına geldiğinde durdu. Yetmiş birinci adımdaydı. Rıhtımın ucunda, daha kimsenin gitmediği saatte, fener yanıyordu.",
          "İlk düşündüğü şey güneş oldu. Bazen batan güneş cama vurur, içeride biri varmış gibi parlardı. Ama gökyüzü sabahtan beri kapalıydı ve deniz kurşun rengindeydi. İkinci düşündüğü şey, dün gece söndürmeyi unuttuğuydu. Bunu da çabuk geçti. On yedi yılda bir kere bile unutmamıştı.",
          "Kalan adımları saymadan yürüdü. Rıhtımın taşları ıslaktı, iki martı dubaların üstünde birbirine sırtını dönmüş duruyordu. Fenerin kapısı kapalıydı. Anahtar da cebindeydi; sol cebinde, her zamanki yerinde.",
          "Kapıyı açtı. İçerisi gaz, tuz ve eski tahta kokuyordu. Fitil düzgün kesilmiş, cam silinmiş, alev tam olması gereken boyda yakılmıştı. Kendisi yaksa bu kadar iyi yakabilirdi.",
          "Küçük masanın üstünde bir kâğıt duruyordu. Nermin kâğıda uzun süre dokunmadı. Sonra dedesinin sesini duyar gibi oldu, başını salladı ve kâğıdı eline aldı.",
          "Kâğıtta tek bir cümle vardı: “Bu akşam geç kalacağını düşündüm.”",
          "Yazı, annesinin yazısıydı.",
        ],
      },
      {
        title: "Annemin Yazısı",
        paragraphs: [
          "Annesinin yazısını unutmak mümkün değildi. K harflerini kapı kolu gibi yazardı, y harflerinin kuyruğunu hiçbir zaman tamamlamazdı. “Tamamlarsam satır bitmiş gibi oluyor,” demişti bir keresinde.",
          "Nermin kâğıdı katlayıp cebine koydu, sonra çıkardı, sonra tekrar koydu. Annesi altı yıldır yoktu. Bu, kasabada herkesin bildiği, kimsenin yüksek sesle söylemediği bir cümleydi.",
          "Ertesi gün kahveye gitti. Balıkçı Halim, ağları onarırken onu dinledi. Dinlerken eli hiç durmadı. “Fener,” dedi sonunda, “benim hatırladığım kadarıyla hiç kendi kendine yanmadı. Ama hiç kendi kendine de sönmedi.”",
          "“Bu ne demek Halim abi?”",
          "“Şu demek kızım. Bir şey her gün yapılıyorsa, bir gün yapan olmasa da yapılmış gibi görünür. İnsanın gözü alışır.”",
          "Nermin’in gözü alışmamıştı. O akşam altı buçukta çıktı evden. Adımlarını saydı: yüz kırk iki. Fener sönüktü. Kapı kilitliydi. Masanın üstü boştu. Fitili kendi kesti, camı kendi sildi, alevi kendi yaktı. Sonra tabureye oturup bekledi.",
          "Beklemenin bir sesi olduğunu o gece öğrendi. Önce dalgaların sesi zannetti, sonra kendi nefesinin. Gece yarısına doğru bunların ikisi de olmadığını anladı. Beklemenin sesi, defterin sayfasını çevirmeye benziyordu.",
          "Defteri de o zaman gördü. Masanın altındaki çekmecede, yağ lekeli bir bezin içindeydi. Kapağında dedesinin adı, onun altında annesinin adı yazılıydı. Üçüncü satır boştu.",
          "İlk sayfada tarih ve hava vardı, o kadar. “12 Ekim. Poyraz. Yakıldı.” Sonraki sayfa: “13 Ekim. Poyraz dindi. Yakıldı.” Yüzlerce sayfa böyle gidiyordu. Nermin parmağını satırların üstünde gezdirdi. Hiçbir gün boş bırakılmamıştı.",
          "Dedesinin yazısı bir sayfanın ortasında bitiyor, aynı sayfanın altında annesininki başlıyordu. Arada ne bir çizgi vardı ne de bir açıklama. Yalnız tarih, hava ve aynı kelime: Yakıldı.",
          "Son sayfaya geldiğinde elleri üşümüştü. Annesinin son satırında tarih vardı, hava vardı. Ama o kelime yoktu. Onun yerine şöyle yazıyordu: “Bundan sonrasını Nermin yazsın.”",
        ],
      },
      {
        title: "Üçüncü Satır",
        paragraphs: [
          "Sabah olunca kasaba her zamanki gibi uyandı. Fırının bacası tüttü, okulun zili beş dakika geç çaldı, Halim teknesine iki kere ıslık çaldı. Nermin fenerin kapısını kilitledi, defteri paltosunun içine soktu ve yokuşu ilk kez saymadan çıktı.",
          "Evde defteri masaya koydu. Altı yıldır her akşam ışığı yakmış, tek satır yazmamıştı. Defterin varlığından haberi yoktu. Annesi bunu ona hiç söylememişti. Belki de söylemişti, Nermin başını sallamış, dinlememişti.",
          "Boş bırakılan günleri hesapladı. İki bin yüz küsur akşam. Hepsini hatırlaması mümkün değildi. Hangi akşam poyraz vardı, hangi akşam deniz çarşaf gibiydi, bilemezdi. Ama bir şeyi biliyordu: Her birinde fener yanmıştı.",
          "Kalemi aldı. Annesinin son satırının altına tarih attı, sonra durdu. Hava durumunu yazacağı yere uzun uzun baktı. Sonunda şöyle yazdı: “Altı yıl. Hava değişti durdu. Yakıldı.”",
          "Bunu yazınca omuzlarındaki şeyin adını buldu. Yıllardır onu yorgunluk zannediyordu. Yorgunluk değildi, tamamlanmamış bir cümleydi.",
          "Akşam kapıyı bir kere kilitledi. Rıhtıma indiğinde küçük bir kız fenerin önünde duruyordu; Halim’in torunu Defne. Ellerini cama dayamış, içeriye bakıyordu.",
          "“Bunu her akşam sen mi yakıyorsun?” diye sordu Defne.",
          "“Çoğunu,” dedi Nermin.",
          "“Gemiler için mi?”",
          "Nermin kapıyı açtı, tabureyi kızın boyuna göre çekti. Fitili birlikte kestiler. Cam silinirken gıcırdadı, Defne güldü.",
          "“Gemilerin haritası var,” dedi Nermin. “Biz bunu, bakacak bir yere ihtiyacı olanlar için yakıyoruz.”",
          "Defne bir şey anlamadı, yine de başını salladı.",
          "Alev tuttu, büyüdü, olması gereken boyda durdu. Nermin çekmeceyi açtı, defteri çıkardı. Kapaktaki üçüncü satıra kendi adını yazdı. K harfi yoktu adında, y harfi de. Ama son harfin kuyruğunu tamamlamadı.",
          "Tamamlarsa satır bitmiş gibi olacaktı.",
        ],
      },
    ],
  },
  {
    slug: "ornek-kuzey-defteri",
    title: "Örnek Eser: Kuzey Defteri",
    description:
      "Deneme amaçlı örnek eser. Yazımı süren, 13 yaş ve üzerine uygun bir öykü; ikinci bölümü henüz taslakta olduğu için okura görünmez.",
    genre: "Öykü",
    contentRating: "teen_13",
    book: false,
    chapters: [
      {
        title: "Kar Başlamadan",
        paragraphs: [
          "Otobüs son durakta bizi indirdiğinde saat dörttü ve hava kararmaya başlamıştı bile. Şoför bavulları kaldırıma dizdi, “Yarına kadar başka araba yok,” dedi, kapıyı kapattı.",
          "Üç kişiydik. Ben, ablam ve babamın bize verdiği defter. Ablam defteri kişiden saymazdı ama ben sayardım, çünkü yol boyunca en çok o konuşmuştu.",
          "Defterin ilk sayfasında bir harita vardı. Babam haritayı kurşun kalemle çizmiş, kuzeyi işaretlemeyi unutmuştu. “Kuzeyi kendiniz bulacaksınız,” diye yazmıştı altına. Bunun bir unutkanlık olmadığını o sırada anlamadık.",
          "Kar başlamadan eve varmamız gerekiyordu. Ablam önden yürüdü. Ben arkadan, ayak izlerine basarak gittim. Kar yoktu daha ama çamur vardı ve çamur da iz tutuyordu.",
          "Yolun ikiye ayrıldığı yerde durduk. Haritada yol ayrılmıyordu. Ablam sağa baktı, ben sola. Sonra ikimiz birden deftere baktık.",
          "İkinci sayfada tek satır vardı: “Ayrıldığınız yerde bekleyin.”",
        ],
      },
      { title: "İkinci Yol", draft: true, paragraphs: ["Bu bölüm henüz taslak; okur görmez."] },
    ],
  },
  {
    slug: "ornek-gece-nobeti",
    title: "Örnek Eser: Gece Nöbeti",
    description:
      "Deneme amaçlı örnek eser. İçeriği sıradan bir hastane nöbetidir; yalnız 18+ erişim adımlarını denemek için 18+ olarak işaretlenmiştir.",
    genre: "Polisiye",
    contentRating: "adult_18",
    book: false,
    wantsReview: true,
    chapters: [
      {
        title: "Saat Üç",
        paragraphs: [
          "Hastanenin üçüncü katında gece, asansörün durmasıyla başlardı. Asansör durunca koridor kendi sesine kalır, floresanlar ince ince öterdi.",
          "Hemşire Suna çizelgeye baktı. On iki yatak, on iki isim. Sonra yatakları saydı. On üç.",
          "Bir kere daha saydı. Gece yarısından sonra insan her şeyi iki kere saymalıydı; ilaçları, basamakları, yatakları. İkinci sayışta da on üç çıktı.",
          "On üçüncü yatakta kimse yoktu. Çarşafı düzgün, yastığı kabarıktı. Başucundaki kartta ise bugünün tarihi ve bir not yazılıydı: “Sabaha gelecek.”",
        ],
      },
    ],
  },
];
