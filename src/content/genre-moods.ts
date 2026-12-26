import type { FamilyName } from "@/lib/writer/atmosphere/families";

/** Bir türün yazı ekranındaki sesi. */
export type GenreMood = {
  family: FamilyName;
  /** Yazı ekranı açılırken görünen cümle. */
  arrival: string;
  /** Boş bölümde duran davet. */
  opening: string;
  /** Yazar takıldığında istediği sorular. */
  questions: readonly [string, string, string, string];
};

/** Yazarlık Okulu'ndaki 85 türün yazı ekranı metinleri; anahtar, türün adıdır. */
export const genreMoods: Readonly<Record<string, GenreMood>> = {
  // Yağmurlu pencere: tetikte olma
  Gerilim: {
    family: "rainyWindow",
    arrival: "Dışarıda yağmur var. İçeride biri bir şey saklıyor.",
    opening: "Okurun sezdiği, kahramanının henüz bilmediği şey ne?",
    questions: [
      "Süre dolduğunda ne geri alınamaz biçimde değişecek?",
      "Okur, kahraman ve tehdit: hangisi neyi daha önce biliyor?",
      "Güvenli görünen seçeneğin gizli bedeli ne?",
      "Bu sahnede hiçbir şey olmasa bile baskıyı ne artırıyor?",
    ],
  },
  Polisiye: {
    family: "rainyWindow",
    arrival: "Yağmur izleri siliyor. Biri buna güveniyor.",
    opening: "Olay yerinde herkesin baktığı ama kimsenin görmediği ayrıntıyla başla…",
    questions: [
      "Suçlu bu sahnede hangi küçük hatayı yapıyor?",
      "Okur bu ipucunu görüyor ama neden önemsemiyor?",
      "Tanık yalan söylemiyorsa neyi yanlış hatırlıyor?",
      "Bu suç ortaya çıkarsa en çok kimin hayatı bozulur?",
    ],
  },
  Dedektif: {
    family: "rainyWindow",
    arrival: "Herkesin bir açıklaması var. Yalnız biri fazla düzgün.",
    opening: "Dedektifin kapıdan girer girmez neyi fark etti?",
    questions: [
      "Dedektifin bu ayrıntıyı ötekilerden önce görmesini sağlayan ne?",
      "Karşısındaki hangi soruya fazla hızlı cevap verdi?",
      "Bu dosya onun kendi geçmişinde nereye dokunuyor?",
      "Okur da aynı ipuçlarıyla çözüme ulaşabilir mi?",
    ],
  },
  Casusluk: {
    family: "rainyWindow",
    arrival: "Buluşma yeri değişti. Bunu bilmemesi gereken biri de geldi.",
    opening: "Kahramanın bugün hangi isimle uyandı?",
    questions: [
      "Kahraman görevini yaparken kime ihanet etmek zorunda kalıyor?",
      "Bu bilgi yanlış elde ne işe yarar?",
      "Sahte kimliğinin hangi yanı artık gerçek oldu?",
      "Karşı taraf, kahramanın bildiğini biliyor mu?",
    ],
  },
  Aksiyon: {
    family: "rainyWindow",
    arrival: "Üç çıkış vardı. İkisi az önce kapandı.",
    opening: "Kahramanın düşünmeye vakti yok. İlk hareketi ne?",
    questions: [
      "Bu çatışma bitince kahramanın elinde eksilen ne?",
      "Mekândaki hangi nesne beklenmedik biçimde işe yarar?",
      "Planı en kötü anda bozan şey ne?",
      "Hız kesildiğinde kahraman neyi itiraf eder?",
    ],
  },

  // Sisli ev: ürperti
  Korku: {
    family: "mistyHouse",
    arrival: "Ev sessiz. Ama sessizliğin yeri dün gece değişti.",
    opening: "Her gece aynı olan şey bu gece neden farklı?",
    questions: [
      "Göstermeden önce okura ne duyurabilirsin?",
      "Kahraman neden hâlâ oradan gitmiyor?",
      "Korktuğu şey, kendisiyle ilgili hangi gerçeğe benziyor?",
      "En güvendiği yer ne zaman güvensiz oluyor?",
    ],
  },
  Gotik: {
    family: "mistyHouse",
    arrival: "Bu evin duvarları hatırlıyor. Sen anlatana kadar bekleyecek.",
    opening: "Evin hangi odası yıllardır kilitli ve anahtar kimde?",
    questions: [
      "Mekân, içindekilerin hangi sırrını taşıyor?",
      "Geçmişte kapanmayan hesap bugün kimin üstünde?",
      "Güzel olan ile çürüyen bu sahnede nerede buluşuyor?",
      "Kahramanı bu eve çeken şey korkudan neden daha güçlü?",
    ],
  },
  Paranormal: {
    family: "mistyHouse",
    arrival: "Sis çekiliyor. Geride bıraktığı şey buraya ait değil.",
    opening: "Kahramanının açıklayamadığı ilk şey ne oldu?",
    questions: [
      "Bu olayın akla yatkın bir açıklaması olsa neresi açıkta kalırdı?",
      "Öteki taraftan gelen ne istiyor?",
      "Kahramana inanmayan ilk kişi kim, nedeni ne?",
      "Bu gücün kuralı ne, bozulursa ne olur?",
    ],
  },

  // Yörünge: merak ve uzaklık
  "Bilim Kurgu": {
    family: "orbit",
    arrival: "Aşağıda bir gezegen dönüyor. Burada yalnız sen ve bir soru var.",
    opening: "Ya şöyle olsaydı…",
    questions: [
      "Bu buluş kimin gününü, nasıl değiştiriyor?",
      "Bu dünyanın kuralı ne ve onu bozmanın bedeli ne?",
      "Yeni olan şey sıradanlaşınca insanlar neyi unuttu?",
      "Karakterin bedeni bu dünyada neyi farklı hissediyor?",
    ],
  },
  Distopya: {
    family: "orbit",
    arrival: "Her şey düzenli, herkes uyumlu. Biri ilk kez neden diye soruyor.",
    opening: "Bu dünyada herkesin olağan saydığı, bizim irkileceğimiz kural ne?",
    questions: [
      "Bu düzen insanlara karşılığında gerçekten ne veriyor?",
      "Kahraman kurala uymayı bıraktığı ilk anda ne kaybeder?",
      "Baskıyı uygulayan kişi kendini neden haklı görüyor?",
      "Bugünkü hangi alışkanlığımız büyüyüp bu dünyaya dönüştü?",
    ],
  },
  Ütopya: {
    family: "orbit",
    arrival: "Burada kimse aç değil, kimse korkmuyor. Peki şimdi ne istiyorlar?",
    opening: "Daha iyi bir dünyada sıradan bir sabah nasıl başlar?",
    questions: [
      "Bu düzen ayakta kalmak için kimden ne istiyor?",
      "Buraya uyum sağlayamayan kişi neyi özlüyor?",
      "Bizim dünyamızdaki hangi sorun burada nasıl çözüldü?",
      "Mutluluğun sınandığı ilk gerçek anlaşmazlık ne?",
    ],
  },
  "Post-Apokaliptik": {
    family: "orbit",
    arrival: "Şehirler sustu. Birisi hâlâ her sabah aynı radyoyu açıyor.",
    opening: "Eski dünyadan kalan hangi eşyayı hâlâ yanında taşıyor?",
    questions: [
      "Hayatta kalmak için hangi değerinden vazgeçti?",
      "Bu dünyada artık para yerine ne geçiyor?",
      "Yeniden kurulmaya değer gördüğü ilk şey ne?",
      "Karşılaştığı yabancıya güvenmesi için ne görmesi gerekir?",
    ],
  },
  Teknoloji: {
    family: "orbit",
    arrival: "Karmaşık görünen her şeyin içinde anlaşılmayı bekleyen basit bir fikir var.",
    opening: "Okurun her gün kullandığı ama nasıl çalıştığını bilmediği şey ne?",
    questions: [
      "Bunu teknik terim kullanmadan nasıl anlatırsın?",
      "Bu teknoloji kimin hangi derdini çözüyor?",
      "Verdiğin bilgi hangi tarihte doğruydu, bugün de öyle mi?",
      "Okur bunu okuduktan sonra neyi farklı yapacak?",
    ],
  },
  "Yapay Zekâ": {
    family: "orbit",
    arrival: "Makine cevap veriyor. Doğru soruyu soracak olan sensin.",
    opening: "İnsanların yapay zekâ hakkında en çok yanıldığı şeyle başla…",
    questions: [
      "Bu sistem neyi gerçekten yapıyor, neyi yapıyor gibi görünüyor?",
      "Yanıldığında bedelini kim ödüyor?",
      "Verdiğin örneği okur kendi başına deneyebilir mi?",
      "Bu bilgi altı ay sonra eskirse geriye hangi fikir kalır?",
    ],
  },
  Programlama: {
    family: "orbit",
    arrival: "İmleç yanıp sönüyor. Büyük sistemler de tek bir satırla başladı.",
    opening: "Okurun ilk on dakikada çalıştırabileceği en küçük örnek ne?",
    questions: [
      "Bu kodu yazmadan önce okurun neyi bilmesi gerekiyor?",
      "Burada en sık yapılan hata ne, mesajı nasıl görünüyor?",
      "Neden bu yolu seçtin, öteki yol ne zaman daha iyi?",
      "Örneği temiz bir bilgisayarda baştan denedin mi?",
    ],
  },

  // Işıklı orman: büyü
  Fantastik: {
    family: "lightForest",
    arrival: "Ağaçların arasında, haritalarda olmayan bir ışık var.",
    opening: "Bu dünyada herkesin bildiği, bizim bilmediğimiz şey ne?",
    questions: [
      "Büyü kullanmanın bedeli ne, kim ödüyor?",
      "Bu dünyanın hangi kuralı kahramanın işini zorlaştırıyor?",
      "Burada yaşayan biri bu sabah kahvaltıda ne yedi?",
      "Olağanüstü olan çıkarılsa geriye hangi insan derdi kalır?",
    ],
  },
  Mitoloji: {
    family: "lightForest",
    arrival: "Bu hikâye senden önce bin kez anlatıldı. Şimdi ateşin başında sen varsın.",
    opening: "Tanrıların bile değiştiremediği şeyle başla…",
    questions: [
      "Bu mit hangi doğa olayına ya da korkuya cevap arıyor?",
      "Bilinen anlatının sustuğu kişi kim, o ne derdi?",
      "Kahraman hangi sınırı aşıyor, karşılığı ne?",
      "Kullandığın anlatının kaynağı ve başka biçimleri neler?",
    ],
  },

  // Sabah penceresi: yakınlık
  Romantik: {
    family: "morningWindow",
    arrival: "Pencere açık, ışık yumuşak. Biri birini ilk kez gerçekten görüyor.",
    opening: "Birbirlerini ilk gördükleri anı değil, ilk fark ettikleri anı yaz…",
    questions: [
      "Birlikte olabilmek için ikisi de neyi değiştirmek zorunda?",
      "Aralarındaki engel dışarıda mı, içlerinde mi?",
      "Birbirlerini tanıdıkça hangi yanlış düşünce çözülüyor?",
      "Bu sahnede söylemek isteyip söyleyemediği cümle ne?",
    ],
  },
  Şiir: {
    family: "morningWindow",
    arrival: "Acele yok. Doğru kelime kendi sessizliğiyle gelir.",
    opening: "Bugün gözüne takılan tek bir şeyi yaz. Adını söylemeden…",
    questions: [
      "Bu dizeden bir kelime çıkarsan hangisi eksikliğini belli eder?",
      "Duygunun adını koymadan onu hangi görüntü taşır?",
      "Yüksek sesle okuduğunda nefesin nerede kesiliyor?",
      "Son dize şiiri kapatıyor mu, yoksa açık mı bırakıyor?",
    ],
  },
  Mektup: {
    family: "morningWindow",
    arrival: "Kâğıdın öbür ucunda biri var. Sesini duymayı bekliyor.",
    opening: "Sevgili… Bunu sana yüz yüze söyleyemediğim için yazıyorum.",
    questions: [
      "Bu mektup neden bugün yazılıyor?",
      "Yalnız ikinizin bildiği hangi ayrıntı burada olmalı?",
      "Yazan kişi hangi cümleyi yazıp sonra silerdi?",
      "Mektup hiç ulaşmazsa ne değişir?",
    ],
  },
  Günlük: {
    family: "morningWindow",
    arrival: "Burada kimse seni düzeltmiyor. Bugünü olduğu gibi bırak.",
    opening: "Bugünden yalnız bir an kalacak olsa hangisi kalsın?",
    questions: [
      "Bugün kimseye söylemediğin şey neydi?",
      "Bu günü hangi koku, ses ya da ışıkla hatırlayacaksın?",
      "Dünkü sen bugünkü cümlene ne derdi?",
      "Yazarken etrafından dolaştığın konu hangisi?",
    ],
  },
  "Yemek ve Gastronomi": {
    family: "morningWindow",
    arrival: "Mutfakta ışık var, tencere yeni ısınıyor. Hikâye kokusundan belli.",
    opening: "Bu yemeği ilk kimin sofrasında tattın?",
    questions: [
      "Okur tarifi okurken hangi kokuyu ve sesi duymalı?",
      "Hangi adımda en çok hata yapılıyor, nasıl anlaşılır?",
      "Ölçüleri kendi mutfağında yeniden denedin mi?",
      "Bu yemek hangi yörenin, hangi ailenin izini taşıyor?",
    ],
  },

  // Akşam lambası: içe dönüş
  Roman: {
    family: "eveningLamp",
    arrival: "Lamba yandı, ev duruldu. Uzun bir yolculuğun ilk cümlesi burada.",
    opening: "Kahramanının hayatı hangi sıradan günde değişmeye başladı?",
    questions: [
      "Kahraman ne istiyor, gerçekte neye ihtiyacı var?",
      "Bu sahne olmasa roman neyi kaybeder?",
      "Yan karakter bu sahneyi kendi hikâyesi sansa ne isterdi?",
      "Bölümün sonunda okur hangi soruyla sayfayı çevirir?",
    ],
  },
  Öykü: {
    family: "eveningLamp",
    arrival: "Bir oda, bir akşam, bir karar. Öyküye bu kadarı yeter.",
    opening: "Olayın başından değil, değişmeden hemen önceki andan başla…",
    questions: [
      "Öykü hangi tek anın etrafında dönüyor?",
      "Anlatmadan bıraktığın şey okura nasıl seziliyor?",
      "Hangi ayrıntı iki işi birden görüyor?",
      "Son cümleyi silsen öykü daha mı güçlü biter?",
    ],
  },
  Novella: {
    family: "eveningLamp",
    arrival: "Tek bir çizgi, sonuna kadar gidecek. Işık yeterince uzun.",
    opening: "Kahramanının peşini bırakmayan tek düşünce ne?",
    questions: [
      "Bu sahne ana çizgiyi ilerletiyor mu, yoksa yana mı kaçıyor?",
      "Baskı bir önceki bölümden bu yana nerede arttı?",
      "Hangi yan karakter olmasa da hikâye eksilmez?",
      "Baştaki hangi görüntü sonda başka bir anlamla dönecek?",
    ],
  },
  "Edebî Kurmaca": {
    family: "eveningLamp",
    arrival: "Olan biten az. Olan bitenin içinde kalan çok.",
    opening: "Kahramanının kendine bile söylemediği cümlenin yanından geç…",
    questions: [
      "Bu cümle yalnız bilgi mi veriyor, bir bakış da taşıyor mu?",
      "Karakter hangi çelişkiyle yaşamayı öğrenmiş?",
      "Mekân, onun içindeki değişimi nasıl belli ediyor?",
      "Okura neyi açıklamadan güvenebilirsin?",
    ],
  },
  Dram: {
    family: "eveningLamp",
    arrival: "Masada iki kişi var, konuşulmayan şey aralarında oturuyor.",
    opening: "Bu akşam sofrada kim eksik?",
    questions: [
      "İkisi de haklıysa bu çatışma nasıl sürer?",
      "Söylenen sözün altında asıl ne isteniyor?",
      "Bu karardan kim hiç sorulmadan etkilenecek?",
      "Barışsalar bile neyi geri getiremezler?",
    ],
  },
  "Psikolojik Roman": {
    family: "eveningLamp",
    arrival: "Oda sakin. Zihninin içi değil.",
    opening: "Kahramanının kendine anlattığı hikâyenin neresi doğru değil?",
    questions: [
      "Gördüğünü mü anlatıyor, görmek istediğini mi?",
      "Bu tepkinin kökü hangi eski ana uzanıyor?",
      "Bedeni, aklından önce neyi belli ediyor?",
      "Başkası aynı sahneyi anlatsa ne değişirdi?",
    ],
  },
  Deneme: {
    family: "eveningLamp",
    arrival: "Kanıtlamak zorunda değilsin. Düşünürken yanında bir okur var.",
    opening: "Uzun zamandır aklına takılan küçük şey ne?",
    questions: [
      "Bu düşünceye seni hangi gerçek an getirdi?",
      "Kendi fikrine en güçlü itirazın ne?",
      "Konudan uzaklaştığın yer aslında asıl konu olabilir mi?",
      "Okur bitirdiğinde neyi yeniden düşünsün?",
    ],
  },
  Anı: {
    family: "eveningLamp",
    arrival: "Lambanın altında eski bir gün duruyor. Ona yeniden bak.",
    opening: "O günden aklında kalan ilk görüntü ne?",
    questions: [
      "O gün bilmediğin, bugün bildiğin şey ne?",
      "Hatırladığın ile sonradan dinlediğin nerede ayrılıyor?",
      "Anlattığın kişi bunu okusa neye itiraz ederdi?",
      "Bu anıyı başkası için de değerli yapan ne?",
    ],
  },

  // Eski çalışma odası: geçmişe tanıklık
  "Tarihî Roman": {
    family: "oldStudy",
    arrival: "Mürekkep taze, yıl çok eski. O günü yaşayan biri kapıda.",
    opening: "Tarihin büyük günü, kahramanın için nasıl sıradan başladı?",
    questions: [
      "Kahraman, bizim sonunu bildiğimiz olaya dair ne bilmiyor?",
      "Bu nesne, sözcük ya da alışkanlık o yıl gerçekten var mıydı?",
      "Onun isteği dönemin hangi kuralına çarpıyor?",
      "Hangi ayrıntı bilgi vermeden dönemi hissettiriyor?",
    ],
  },
  "Alternatif Tarih": {
    family: "oldStudy",
    arrival: "Haritadaki tek çizgi başka çekildi. Gerisini sen biliyorsun.",
    opening: "Tarih hangi günün hangi saatinde yolundan ayrıldı?",
    questions: [
      "Bu değişiklik sıradan birinin sabahına nasıl yansıyor?",
      "Gerçekte kaybeden kim burada kazandı?",
      "Değişmeyen şey ne, neden direniyor?",
      "Okur ayrılma noktasını ne zaman fark etmeli?",
    ],
  },
  Tarih: {
    family: "oldStudy",
    arrival: "Belgeler masada, tozu yeni alındı. Şimdi sorular senin.",
    opening: "Bu dönem hakkında herkesin bildiğini sandığı şey ne?",
    questions: [
      "Bu cümlenin arkasında hangi kaynak duruyor?",
      "Kaynağı yazan kişi neyi görmek istemiş olabilir?",
      "Olayı o günün insanı nasıl adlandırırdı?",
      "Karşı görüşteki tarihçi buna ne derdi?",
    ],
  },
  Biyografi: {
    family: "oldStudy",
    arrival: "Bir ömür, birkaç mektup, çokça sessizlik. Onu dikkatle aç.",
    opening: "Onu tanımayan birine hangi tek anını anlatırdın?",
    questions: [
      "Bu kişi hangi seçimde başka biri olabilirdi?",
      "Yakınındaki biri onu nasıl farklı anlatırdı?",
      "Bu bilgi belgeye mi dayanıyor, senin yorumuna mı?",
      "Hayranlık ya da kızgınlık hangi cümleni eğiyor?",
    ],
  },
  Otobiyografi: {
    family: "oldStudy",
    arrival: "Bütün odalarını bildiğin bir ev bu. Hangi kapıdan gireceksin?",
    opening: "Bugünkü seni yapan ilk karar hangisiydi?",
    questions: [
      "Hayatını hangi soru baştan sona birbirine bağlıyor?",
      "Kendini kayırdığın yer neresi?",
      "Bu olayı yaşarken ne hissettin, şimdi ne düşünüyorsun?",
      "Anlattığın kişilerin izni ve mahremiyeti tamam mı?",
    ],
  },
  Portre: {
    family: "oldStudy",
    arrival: "Karşında biri oturuyor. Konuşmadan önce ellerine bak.",
    opening: "Onu odaya girişinden nasıl tanırsın?",
    questions: [
      "Hangi küçük alışkanlığı onu ele veriyor?",
      "Söylediği ile yaptığı nerede ayrılıyor?",
      "Onu başkasıyla karışmayacak yapan cümle hangisi?",
      "Gördüğünü mü yazdın, hakkında duyduğunu mu?",
    ],
  },

  // Açık yol: yola çıkma
  Macera: {
    family: "openRoad",
    arrival: "Yol aşağıda kıvrılıyor. Haritanın son çizgisi burada bitiyor.",
    opening: "Kahramanını evinden çıkaran, geri dönmeyi imkânsız yapan şey ne?",
    questions: [
      "Bu engel kahramandan hangi yeni beceriyi istiyor?",
      "Yol arkadaşlarından hangisi başka bir şey arıyor?",
      "Doğa ya da mekân bu sahnede nasıl karşı koyuyor?",
      "Aradığını bulduğunda aslında ne bulmuş olacak?",
    ],
  },
  "Gezi Yazısı": {
    family: "openRoad",
    arrival: "Sabah erken, yol boş. İlk gördüğünü unutmadan yaz.",
    opening: "Oraya vardığında beklediğinden farklı olan ilk şey neydi?",
    questions: [
      "Bu yeri fotoğrafın gösteremediği hangi şey anlatır?",
      "Orada yaşayan biriyle konuştuğunda ne değişti?",
      "Yolculuk sende hangi düşünceyi yerinden oynattı?",
      "Okur sokağı kokusuyla, sesiyle duyabiliyor mu?",
    ],
  },
  Seyahat: {
    family: "openRoad",
    arrival: "Çanta hazır, pencere kenarı senin. Birinin yolunu sen açacaksın.",
    opening: "Oraya ilk kez gidecek birine önce ne söylerdin?",
    questions: [
      "Bu bilgi hangi tarihte doğruydu, okur nereden denetler?",
      "Herkesin gittiği yerin hemen yanında ne var?",
      "Bütçesi ya da zamanı az olan okur ne yapsın?",
      "Orada yaşayanlara saygılı davranmak için ne bilinmeli?",
    ],
  },
  Spor: {
    family: "openRoad",
    arrival: "Nefesini ayarla. Başlama çizgisi hemen önünde.",
    opening: "Kimsenin izlemediği o antrenmandan başla…",
    questions: [
      "Skorun söylemediği asıl hikâye ne?",
      "Bedenin yorulduğu anda zihinde ne oluyor?",
      "Kullandığın sayı ve teknik bilgi nereden geliyor?",
      "Bu sporu hiç bilmeyen okur heyecanı nerede yakalar?",
    ],
  },

  // Kâğıttan gün: oyun
  Masal: {
    family: "paperDay",
    arrival: "Bir varmış, bir yokmuş. Bugün anlatma sırası sende.",
    opening: "Evvel zaman içinde, her şeyin konuştuğu bir yerde…",
    questions: [
      "Büyünün kuralı ne, kim bozmaya kalkıyor?",
      "Üç kez tekrarlanan şey üçüncüde nasıl değişiyor?",
      "Bu cümle yüksek sesle okununca kulağa hoş geliyor mu?",
      "Kahraman evine dönerken yanında ne getiriyor?",
    ],
  },
  Fabl: {
    family: "paperDay",
    arrival: "Karga dalda, tilki aşağıda. İkisi de kendini akıllı sanıyor.",
    opening: "Ormanda herkes onu tek bir huyuyla tanırmış…",
    questions: [
      "Bu hayvan hangi insan huyunu taşıyor?",
      "Ders söylenmese de olaydan anlaşılıyor mu?",
      "Neden bu hikâye için tam da bu hayvan?",
      "Kaybeden de biraz haklı olabilir mi?",
    ],
  },
  "Çocuk Hikâyesi": {
    family: "paperDay",
    arrival: "Rüzgâr hafif, gökyüzü kocaman. Bugün her şey olabilir.",
    opening: "Bir varmış, biri her şeyi çok merak edermiş…",
    questions: [
      "Çocuk bu sorunu kendi başına nasıl çözmeye kalkışıyor?",
      "Bu anda ne duyuyor, neye dokunuyor, hangi kokuyu alıyor?",
      "Yetişkinlerin fark etmediği neyi yalnız o fark etti?",
      "Bu sayfayı sesli okusan nerede gülerdin?",
    ],
  },
  "Çocuk Romanı": {
    family: "paperDay",
    arrival: "Okul bitti, bisikletler dışarıda. Büyük bir yaz başlıyor.",
    opening: "Yetişkinlerin inanmadığı olay hangi sabah başladı?",
    questions: [
      "Arkadaşlar arasındaki ilk çatlak nerede oluşuyor?",
      "Çocuk bu bölümde hangi kararı kendi veriyor?",
      "Bölüm sonunda hangi merak ışığı söndürmeyi geciktirir?",
      "Dil, kahramanın yaşındaki bir çocuğa gerçek geliyor mu?",
    ],
  },
  "Eğitici Çocuk Kitabı": {
    family: "paperDay",
    arrival: "Küçük bir soru havada süzülüyor. Birlikte yakalayalım.",
    opening: "Bir çocuğun sorabileceği en güzel “neden?” hangisi?",
    questions: [
      "Çocuk bunu okurken eliyle ne yapabilir?",
      "Bu bilgi yaş grubuna göre doğru ve yeterince basit mi?",
      "Sayfada tek bir yeni fikir mi var?",
      "Öğrendiğini hangi oyunda ya da günlük işte kullanır?",
    ],
  },

  // Canlı sokak: neşe ve enerji
  "Genç Yetişkin": {
    family: "livelyStreet",
    arrival: "Hava kararıyor, ışıklar yandı. Bu gece her şey ilk kez oluyor.",
    opening: "Kahramanının kimseye atmadığı mesajda ne yazıyor?",
    questions: [
      "Bu karar gerçekten onun mu, arkadaşlarının mı?",
      "Kimin yanında başka biri gibi davranıyor?",
      "İlk kez yaşadığı şey ona ne hissettiriyor?",
      "Yetişkinlerin küçümsediği bu dert neden dünyalar kadar büyük?",
    ],
  },
  Mizah: {
    family: "livelyStreet",
    arrival: "Sokakta herkes ciddi. Biri birazdan ayağını yanlış basacak.",
    opening: "Kahramanın dünyanın en basit işini yapacaktı…",
    questions: [
      "Karakter bu saçma durumu neden son derece ciddiye alıyor?",
      "Bir adım daha büyütürsen ne olur?",
      "Şakanın vurucu sözü cümlenin en sonunda mı?",
      "Güldüren şey kişinin zayıflığı mı, durumun kendisi mi?",
    ],
  },
  "Hiciv (Satir)": {
    family: "livelyStreet",
    arrival: "Tören başladı, herkes alkışlıyor. Neyi alkışladıklarını soran yok.",
    opening: "Saçmalığı savunan kişinin en inandırıcı cümlesiyle başla…",
    questions: [
      "Hedefin bir kişi mi, bir alışkanlık ya da düzen mi?",
      "Bu mantığı sonuna kadar götürürsen nereye varır?",
      "Okur şaka ile iddiayı birbirinden ayırabilir mi?",
      "Gülmenin ardından hangi rahatsızlık kalmalı?",
    ],
  },
  Karikatür: {
    family: "livelyStreet",
    arrival: "Bir bakış, bir balon, bir an. Bütün sokak tek kareye sığar.",
    opening: "Karede kim var, o anda ne oluyor, kim ne diyor?",
    questions: [
      "Yazıyı kaldırsan çizim ne kadarını anlatır?",
      "Göz karede önce nereye, sonra nereye gidiyor?",
      "Balondaki sözün yarısını atabilir misin?",
      "Gülünç olan hangi iki şeyin yan yana gelişi?",
    ],
  },

  // Çizim masası: kare kare düşünme
  "Çizgi Roman": {
    family: "drawingTable",
    arrival: "Mürekkep açık, ilk kare boş. Göz nereye bakacak?",
    opening: "1. sayfa, 1. kare: Okur ilk ne görüyor?",
    questions: [
      "Bu sayfa çevrildiğinde okuru hangi görüntü karşılıyor?",
      "İki kare arasındaki boşlukta ne oldu?",
      "Bu sözü çizim zaten söylüyor mu?",
      "Hangi kare en büyük yeri hak ediyor?",
    ],
  },
  "Grafik Roman": {
    family: "drawingTable",
    arrival: "Kâğıt sessiz, renkler bekliyor. Bazı şeyler yalnız çizilerek söylenir.",
    opening: "Hiç söz olmadan anlatacağın ilk an hangisi?",
    questions: [
      "Bölüm boyunca hangi görsel iz geri dönüyor?",
      "Renk ya da ışık kahramanın halini nasıl izliyor?",
      "Bu sessiz kare okuru ne kadar bekletmeli?",
      "Metin ile görüntü burada çelişse ne kazanırsın?",
    ],
  },
  Manga: {
    family: "drawingTable",
    arrival: "Rüzgâr sayfayı çeviriyor. Hız çizgileri çoktan yola çıktı.",
    opening: "Kahramanının gözlerine yaklaş. Neye karar verdi?",
    questions: [
      "Bu duyguyu hangi yakın plan taşır?",
      "Sayfa sağdan sola akarken ritim nerede yavaşlıyor?",
      "Rakibi güçlü yapan inanç ne?",
      "Bölümün son karesi neyi yarım bırakıyor?",
    ],
  },
  Webtoon: {
    family: "drawingTable",
    arrival: "Ekran aşağı kayıyor. Bir sonraki kare parmağın ucunda.",
    opening: "Okur ekranı kaydırdığında ilk neyle karşılaşsın?",
    questions: [
      "İki kare arasındaki boşluk gerilimi mi, dinlenmeyi mi taşıyor?",
      "Bu sahne küçük telefon ekranında okunuyor mu?",
      "Kaydırırken ortaya çıkacak sürpriz nerede?",
      "Bölüm hangi anda durursa okur haftayı bekler?",
    ],
  },

  // Sahne ışığı: sesini duyma
  "Film Senaryosu": {
    family: "stageLight",
    arrival: "Salon karardı. Perdede ilk görüntü senin.",
    opening: "İÇ. / DIŞ. Neredeyiz, saat kaç, ilk ne görüyoruz?",
    questions: [
      "Bu bilgiyi söz yerine hangi hareket gösterir?",
      "Karakter sahneye ne isteyerek girdi, neyle çıktı?",
      "Sahneye daha geç girip daha erken çıkabilir misin?",
      "Kamera göremiyorsa, duyulmuyorsa neden yazıyor?",
    ],
  },
  "Dizi Senaryosu": {
    family: "stageLight",
    arrival: "Işık yandı, ekip yerinde. Seyirci haftaya da dönecek.",
    opening: "Bölümün ilk dakikasında kimin dengesi bozuluyor?",
    questions: [
      "Bu bölümün kendi sorusu ne, sezonunki ne?",
      "Yan hikâye ana hikâyeye nerede çarpıyor?",
      "Karakter sezon başındaki haliyle bu kararı verir miydi?",
      "Seyirciyi sonraki bölüme hangi an taşıyor?",
    ],
  },
  "Kısa Film Senaryosu": {
    family: "stageLight",
    arrival: "Birkaç dakikan var. Tek bir ışık yeter.",
    opening: "Tek mekân, tek istek, tek engel. İlk görüntü ne?",
    questions: [
      "Film tek cümleyle hangi anı anlatıyor?",
      "Bu sahne eldeki bütçe ve mekânla çekilebilir mi?",
      "Hangi replik bir bakışla değişebilir?",
      "Son görüntü ilk görüntüye ne ekliyor?",
    ],
  },
  Tiyatro: {
    family: "stageLight",
    arrival: "Perde kapalı, salon nefesini tuttu. İlk ses kimden gelecek?",
    opening: "Perde açılır. Sahnede kim var, ne yapmaya çalışıyor?",
    questions: [
      "Bu replikle karşısındakine ne yaptırmak istiyor?",
      "Sahnedeki hangi eşya oyunun sonunda başka anlam taşır?",
      "Sahne dışında olan şey nasıl duyuluyor?",
      "Oyuncu burada sussa ne anlaşılırdı?",
    ],
  },
  "Radyo Tiyatrosu": {
    family: "stageLight",
    arrival: "Gözlerini kapat. Kapı gıcırdıyor, biri içeri giriyor.",
    opening: "Dinleyici ilk hangi sesi duyuyor?",
    questions: [
      "Nerede olduğumuzu hangi ses söylüyor?",
      "Gözü kapalı biri kimin konuştuğunu ayırt eder mi?",
      "Buradaki sessizlik ne kadar sürmeli?",
      "Anlatıcı olmasa bu sahne yine anlaşılır mı?",
    ],
  },
  "Podcast Senaryosu": {
    family: "stageLight",
    arrival: "Mikrofon açık. Kulağın dibinde tek bir dinleyici var.",
    opening: "İlk otuz saniyede dinleyiciye hangi soruyu bırakacaksın?",
    questions: [
      "Bu cümleyi bir arkadaşına söyler gibi söyleyebiliyor musun?",
      "Dinleyici tam burada neden kapatmasın?",
      "Bu bölümden akılda kalacak tek cümle ne?",
      "Müzik ya da duraklama nerede söze yer açmalı?",
    ],
  },
  "Belgesel Senaryosu": {
    family: "stageLight",
    arrival: "Kamera bekliyor. Gerçek, acele etmeyene görünür.",
    opening: "Bu gerçeği hangi insanın gözünden izlemeye başlıyoruz?",
    questions: [
      "Bunu anlatmak yerine hangi görüntüyle gösterebilirsin?",
      "Bu bilgi hangi kaynakla doğrulandı?",
      "Kimin sesi eksik, neden?",
      "Çekilen kişinin izni ve güvenliği tamam mı?",
    ],
  },
  Söyleşi: {
    family: "stageLight",
    arrival: "İki koltuk, bir ışık. Karşındaki anlatmaya hazır.",
    opening: "Ona daha önce kimsenin sormadığı soru ne?",
    questions: [
      "Bu cevabın ardından gelmesi gereken soru hangisi?",
      "Sözünü kısaltırken anlamını değiştirdin mi?",
      "Konuşurken durakladığı yerde ne vardı?",
      "Okur bu kişiyi tanımıyorsa ilk ne bilmeli?",
    ],
  },

  // Kütüphane: sakin düşünme
  Makale: {
    family: "library",
    arrival: "Salon sessiz. Söyleyecek tek bir şeyin var, açıkça söyle.",
    opening: "Bu yazı okuru hangi tek fikre götürecek?",
    questions: [
      "Ana iddianı tek cümlede yazabiliyor musun?",
      "Bu paragraf iddiaya ne ekliyor?",
      "Okurun ilk itirazına nerede cevap veriyorsun?",
      "Hangi cümle kaynaksız duruyor?",
    ],
  },
  Araştırma: {
    family: "library",
    arrival: "Raflar dolu, soru senin. Cevabı bilmemek iyi bir başlangıç.",
    opening: "Henüz kimsenin tam cevaplamadığı soru ne?",
    questions: [
      "Bu soruya hangi veri gerçekten cevap verebilir?",
      "Sonuç beklediğin gibi çıkmazsa bunu nasıl yazarsın?",
      "Başkası aynı yolu izlese aynı yere varır mı?",
      "Bulgu nerede bitiyor, yorumun nerede başlıyor?",
    ],
  },
  Tez: {
    family: "library",
    arrival: "Uzun bir çalışma, küçük adımlarla ilerler. Bugün yalnız bir adım.",
    opening: "Bugün yazacağın kısım araştırma sorusunun neresine dokunuyor?",
    questions: [
      "Bu bölüm bitince okur neyi kabul etmiş olmalı?",
      "Alandaki hangi boşluğu dolduruyorsun?",
      "Yöntemini neden seçtiğini savunabilir misin?",
      "Danışmanın bu sayfada ilk neyi sorardı?",
    ],
  },
  Bildiri: {
    family: "library",
    arrival: "Kürsü hazır, süre kısa. En önemli bulgun önde yürüsün.",
    opening: "Dinleyici salondan hangi sonuçla ayrılsın?",
    questions: [
      "Bu bilgi süreye sığıyor mu, yoksa ekte mi durmalı?",
      "Çalışmanın yeni olan yanı hangi cümlede?",
      "Hangi tablo ya da şekil üç paragrafın yerini tutar?",
      "Sana sorulacak ilk zor soru ne?",
    ],
  },
  "Vaka Analizi": {
    family: "library",
    arrival: "Tek bir olay, dikkatle bakıldığında çok şey söyler.",
    opening: "Karar verilmeden önceki gün eldeki bilgi neydi?",
    questions: [
      "Olgu ile senin yorumun açıkça ayrılıyor mu?",
      "O koşullarda başka hangi yol seçilebilirdi?",
      "Bu olaydan çıkan ders hangi durumda geçerli olmaz?",
      "Kişi ve kurumların gizliliği korunuyor mu?",
    ],
  },
  "Akademik İnceleme": {
    family: "library",
    arrival: "Masanda birçok ses var. Onları birbirleriyle konuştur.",
    opening: "Bu alandaki çalışmalar en çok hangi konuda ayrılıyor?",
    questions: [
      "Kaynakları sıralıyor musun, karşılaştırıyor musun?",
      "Hangi çalışmayı neden dışarıda bıraktın?",
      "Görüşlerin ayrıldığı yerde kanıtlar ne kadar güçlü?",
      "Bütün bunlardan sonra hangi soru hâlâ açık?",
    ],
  },
  İnceleme: {
    family: "library",
    arrival: "Eseri aç, acele etme. İlk bakışta görünmeyen bekliyor.",
    opening: "Eserin seni durduran yeri neresiydi?",
    questions: [
      "Söylediğini eserin hangi yeri gösteriyor?",
      "Parçalar birlikte nasıl bir bütün kuruyor?",
      "Eseri bilmeyen okur seni izleyebiliyor mu?",
      "Betimlemeden çözümlemeye nerede geçiyorsun?",
    ],
  },
  Eleştiri: {
    family: "library",
    arrival: "Beğenmek kolay, beğenmemek de. Nedenini göstermek için buradasın.",
    opening: "Eser ne yapmak istiyor, bunu ne kadar başarıyor?",
    questions: [
      "Ölçütün ne, okura söyledin mi?",
      "Bu yargıyı eserden hangi örnek destekliyor?",
      "Eserin en güçlü savunması ne olurdu?",
      "Eseri mi eleştiriyorsun, sahibini mi?",
    ],
  },
  Felsefe: {
    family: "library",
    arrival: "Herkesin kullandığı bir kelime. Peki tam olarak ne demek?",
    opening: "Apaçık sandığın hangi düşünce, sorulunca dağılıyor?",
    questions: [
      "Kullandığın kavramı kendi cümlenle tanımlayabilir misin?",
      "Bu sonuca varmak için neyi sorgulamadan kabul ettin?",
      "İddianı çürütecek en iyi örnek hangisi?",
      "Bu düşünce günlük bir kararı nasıl değiştirir?",
    ],
  },
  Psikoloji: {
    family: "library",
    arrival: "İnsan kendini anlamaya çalışıyor. Ona sakin bir cümleyle eşlik et.",
    opening: "Okurun kendinde fark edip adını koyamadığı şey ne?",
    questions: [
      "Bu bilgi araştırmaya mı, tek bir gözleme mi dayanıyor?",
      "Okur bunu kendine teşhis koymak için kullanabilir mi?",
      "Örnekteki kişi tanınabiliyor mu?",
      "Nerede bir uzmana başvurmasını söylemelisin?",
    ],
  },
  Sosyoloji: {
    family: "library",
    arrival: "Herkes kendi kararını verdiğini sanıyor. Biraz geriden bak.",
    opening: "Çok sıradan görünen hangi davranışı topluca yapıyoruz?",
    questions: [
      "Bu durum kime kolaylık, kime zorluk getiriyor?",
      "Başka bir yerde ya da zamanda da böyle miydi?",
      "Genellediğin grup içinde kimler farklı yaşıyor?",
      "Verin kimleri sayıyor, kimleri dışarıda bırakıyor?",
    ],
  },
  Hukuk: {
    family: "library",
    arrival: "Her maddenin arkasında bir insan derdi var. Açık yaz.",
    opening: "Okur hangi sorunla karşılaşınca bu kitabı açacak?",
    questions: [
      "Dayandığın mevzuat bugün yürürlükte mi?",
      "Bu terimi hukukçu olmayan biri nasıl anlar?",
      "Kural ile istisnası açıkça ayrılıyor mu?",
      "Genel bilgi ile kişiye özel danışmanlığın sınırı belli mi?",
    ],
  },
  Siyaset: {
    family: "library",
    arrival: "Gürültü dışarıda kaldı. Burada düşünceye yer var.",
    opening: "Tartışmanın iki tarafının da atladığı soru ne?",
    questions: [
      "Karşı görüşü, sahibinin kabul edeceği biçimde anlattın mı?",
      "Bu karardan kim, nasıl etkileniyor?",
      "Olgu ile değer yargısı hangi cümlede karışıyor?",
      "Sayının kaynağı ve tarihi yazıyor mu?",
    ],
  },
  "Din ve İnanç": {
    family: "library",
    arrival: "Sakin bir ışık, dikkatli bir dil. Söz burada ağırlığıyla durur.",
    opening: "İnsanı bu soruya getiren arayış ne?",
    questions: [
      "Bu bilgi hangi kaynağa dayanıyor, okur ona ulaşabilir mi?",
      "Farklı yorumlar olduğunu açıkça söyledin mi?",
      "Başka inançtan bir okur bu cümlede kendine saygı görür mü?",
      "Aktardığın görüş ile kendi yorumun ayrılıyor mu?",
    ],
  },

  // Aydınlık stüdyo: açık zihin
  "Kişisel Gelişim": {
    family: "brightStudio",
    arrival: "Masa toplandı, ışık içeride. Birine küçük bir adım göstereceksin.",
    opening: "Okurun bugün takılıp kaldığı yer neresi?",
    questions: [
      "Okur bunu bu akşam beş dakikada deneyebilir mi?",
      "Bu öneri kimin işine yaramaz?",
      "Sözünü hangi deneyim ya da araştırma destekliyor?",
      "Okuru suçlamadan nasıl cesaretlendirirsin?",
    ],
  },
  "İş Dünyası": {
    family: "brightStudio",
    arrival: "Gün başlıyor, tahta boş. İyi bir fikir sade anlatılır.",
    opening: "İyi bir ekibin bile her hafta tökezlediği şey ne?",
    questions: [
      "Bu öneri yarınki toplantıda nasıl uygulanır?",
      "Verdiğin örnek büyük şirketlerin dışında da geçerli mi?",
      "İşe yaramadığı bir durumu anlattın mı?",
      "Bunu yöneten değil, çalışan okusa ne düşünürdü?",
    ],
  },
  Girişimcilik: {
    family: "brightStudio",
    arrival: "Henüz ürün yok, unvan yok. Çözmek istediğin bir dert var.",
    opening: "Bu derdi yaşayan ilk kişi kimdi, ne anlattı?",
    questions: [
      "En pahalı hatan sana ne öğretti?",
      "Okur bunu para harcamadan nasıl sınar?",
      "Başarıda şansın payını söyledin mi?",
      "Vazgeçmek ne zaman doğru karardır?",
    ],
  },
  Finans: {
    family: "brightStudio",
    arrival: "Rakamlar sakin. Onları anlaşılır kılacak bir cümle arıyorsun.",
    opening: "Okur parasıyla ilgili hangi kararda zorlanıyor?",
    questions: [
      "Riskini kazancı kadar açık yazdın mı?",
      "Bu hesabı okur kendi rakamlarıyla yapabilir mi?",
      "Oran, vergi ya da kural hangi tarihe ait?",
      "Genel bilgi mi veriyorsun, yatırım tavsiyesi mi?",
    ],
  },
  Ekonomi: {
    family: "brightStudio",
    arrival: "Bir ekmeğin fiyatında bütün bir dünya var. Oradan başla.",
    opening: "Okurun cebinde hissettiği hangi değişimi açıklayacaksın?",
    questions: [
      "Bu değişimden kim kazanıyor, kim kaybediyor?",
      "Birlikte olan iki şeyden biri gerçekten ötekine mi yol açtı?",
      "Bu kavramı pazar alışverişiyle anlatabilir misin?",
      "Başka bir iktisatçı aynı veriyi nasıl okurdu?",
    ],
  },
  İletişim: {
    family: "brightStudio",
    arrival: "Söylenen ile duyulan arasında küçük bir boşluk var. Orayı yaz.",
    opening: "En son hangi söz yanlış anlaşıldı, neden?",
    questions: [
      "Bu cümleyi karşı taraf nasıl duyar?",
      "Örnek konuşman gerçek insanların konuşmasına benziyor mu?",
      "Susmanın daha doğru olduğu an hangisi?",
      "Okur bunu bugün kiminle deneyebilir?",
    ],
  },
  Eğitim: {
    family: "brightStudio",
    arrival: "Sınıf aydınlık, sıralar boş. Birazdan biri ilk kez anlayacak.",
    opening: "Öğrencinin “şimdi anladım” dediği an nasıl geldi?",
    questions: [
      "Okur bu bölümün sonunda neyi yapabilir olacak?",
      "Anlamayan öğrenci tam olarak nerede takılıyor?",
      "Bu yöntem kalabalık bir sınıfta da işler mi?",
      "Öğrenildiğini nereden anlayacaksın?",
    ],
  },
  Sanat: {
    family: "brightStudio",
    arrival: "Atölyede ışık doğru yerde. Şimdi gerçekten bak.",
    opening: "Seni önünde en uzun tutan eser hangisi?",
    questions: [
      "Eseri görmeyen biri onu gözünde canlandırabilir mi?",
      "Sanatçı hangi kuralı bilerek bozdu?",
      "Eser yapıldığı günde nasıl karşılandı?",
      "Kullanacağın görselin izni ve künyesi tamam mı?",
    ],
  },
  Mimarlık: {
    family: "brightStudio",
    arrival: "Boş bir oda, içeri giren gün. Mekân konuşmaya buradan başlar.",
    opening: "Bir yapıya girdiğinde ilk neyi fark edersin?",
    questions: [
      "Bu mekânda insan nasıl yürüyor, nerede duruyor?",
      "Yapı iklime ve bulunduğu sokağa nasıl cevap veriyor?",
      "Plan ya da kesit bu paragrafın yerini tutar mı?",
      "Yıllar sonra içinde yaşayanlar neyi değiştirmiş?",
    ],
  },
  Sağlık: {
    family: "brightStudio",
    arrival: "Derin bir nefes. Güven veren bilgi, sade söylenir.",
    opening: "Okur bu konuda en çok neden endişe ediyor?",
    questions: [
      "Bu bilgi hangi güncel ve güvenilir kaynağa dayanıyor?",
      "Bu öneri kimler için sakıncalı olabilir?",
      "Hangi belirtide hekime gitmesi gerektiğini yazdın mı?",
      "Korkutmadan ve kesin söz vermeden anlatabiliyor musun?",
    ],
  },
};
