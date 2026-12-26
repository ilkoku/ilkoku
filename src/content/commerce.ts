export const saleStatus = {
  draft: "Taslak",
  ready: "Hazır",
  active: "Aktif",
  paused: "Duraklatıldı",
  seller: "Satıcı onayı bekliyor",
};

const back = "Satış & Erişim'e dön";
const billingLink = "Fatura ve vergi bilgilerim";

export const salesPage = {
  seoTitle: "Satış & Erişim | İlkOku",
  eyebrow: "1. adım · Eser seç",
  title: "Satış & Erişim",
  text: "Önce eserini seç. Bölüm erişimlerini planla, ardından eserin ücretsiz veya ücretli modelini hazırla.",
  badge: "Satış hazırlık modu",
  links: [
    { label: "Kuponları yönet", href: "/satis-erisim/kuponlar" },
    { label: "Kazanç hesaplaması", href: "/satis-erisim/kazanc-hesaplama" },
    { label: "Ödemelerim", href: "/satis-erisim/odemelerim" },
    { label: billingLink, href: "/satis-erisim/odeme-vergi-bilgileri" },
  ],
  zero: {
    eyebrow: "Yazar · 0 TL çalışma modeli",
    title: "Satış ekranların hazır",
    text: "Mevcut tutar 0 TL olsa da eser satış modeli, bölüm erişimi, fatura beyanı ve komisyon oranı ekranları kullanılabilir. Eserin sahibi ve satıcısı yazardır, alıcı okurdur; İlkOku yayına destek veren aracı ve komisyoncudur.",
    note: "Bu bölüm bilgilendirme amaçlıdır; yazar adına satış, komisyon tahakkuku, stopaj, fatura veya ödeme kaydı oluşturmaz.",
    billing: "Fatura durumum",
    earnings: "Kazanç hesaplaması",
  },
  notice:
    "Ücretli eser ayarlarını şimdiden hazırlayabilirsin; adımları doldurmak okurların erişimini değiştirmez. Son adımdaki “Satışa hazırla” onayıyla Kilitli seçtiğin bölümler okurlara kapanır.",
  empty: "Satış ve erişim planı oluşturmak için önce bir eser oluşturmalısın.",
  work: {
    eyebrow: "Eser",
    plan: "Erişimi planla",
    settings: "Satış ayarlarını aç",
    earnings: "Bu eserin komisyon ve kazanç hesabı",
    view: "Okur eser sayfasını gör",
    unpublished: "Eser yayımlanınca satışa açılabilir",
  },
  models: { unset: "Ayarlanmadı", free: "Ücretsiz", zero: "Ücretli · 0 TL" },
};

export const accessTypes = { preview: "Ön İzleme", locked: "Kilitli" };

export const workSalePage = {
  seoTitle: "Eser Satış & Erişim | İlkOku",
  eyebrow: "Satış & Erişim",
  text: "Bölüm erişimlerini, yayın modelini, sözleşmeyi ve eser bazlı son onayı tek akışta tamamla.",
  billing: billingLink,
  back: "Eserlere dön",
  pendingChanges:
    "Bu eserde kaydedilmiş taslak değişiklikler var. Son onaylı ücretli durum okuyucu tarafında korunuyor; yeni model, fiyat veya bölüm erişim planı ancak eser bazlı son onay tamamlandığında yürürlüğe girer.",
  unconfirmed:
    "Bu eserin satış ayarları henüz onaylanmadı. Aşağıdaki adımlar tamamlanıp son onay verilene kadar okurların erişimi değişmez. Eser ücretliyse onayla birlikte Kilitli bölümler kapanır; ücretsiz eserin bütün bölümleri açık kalır.",
  preparation:
    "Hazırlık modu açık. Ücretli modelin fiyatı bu aşamada sabit 0 TL'dir. Okur Dijital İçerik Satın Alma Koşulları aktifse Ön İzleme bölümleri açık kalır; Kilitli bölümler 0 TL satın alma işlemi tamamlandıktan sonra açılır. Harici ödeme sağlayıcısı kullanılmaz.",
  access: {
    eyebrow: "2. adım",
    title: "Erişimleri planla",
    text: "Her bölümü bağımsız olarak Ön İzleme veya Kilitli seçebilirsin. Kilitli seçimi yalnız ücretli eserde geçerlidir; ücretsiz eserde bütün bölümler okunur.",
    complete: "Plan tamam",
    empty: "Bu eserde henüz bölüm bulunmuyor.",
    unsaved: "Henüz erişim planı kaydedilmedi",
    submit: "Erişim planını kaydet",
    saved: "Erişim planı kaydedildi.",
    missing: "Her bölüm için Ön İzleme veya Kilitli seçimini açıkça yapmalısın.",
  },
  model: {
    eyebrow: "3. adım",
    title: "Ücretsiz / Ücretli seç",
    text: "Eserin bütün okurlara ücretsiz mi, kilitli bölümleriyle ücretli mi olacağını seç. Ödeme sistemi açılana kadar ücretli eserler 0 TL'dir.",
    done: "Model kaydedildi",
    waiting: "Model bekliyor",
    free: { label: "Ücretsiz", text: "Okurdan ödeme istenmez." },
    paid: { label: "Ücretli", text: "Gerçek fiyat alanı ödeme sistemi devreye alınırken açılacak.",
      minor: "18 yaşını doldurduğunda seçebilirsin.",
    },
    price: "Eser satış fiyatı (KDV hariç)",
    oldPrice: "Eser satış fiyatı (eski kayıt, otomatik KDV eklenmez)",
    document: {
      legend: "Satışın belgesi",
      text: "Bu eserin satışında hangi belgenin düzenleneceğini sen seçersin.",
      options: {
        invoicing: { label: "Faturam var", text: "Faturamı İlkOku'ya ben keserim." },
        non_invoicing: { label: "Faturam yok", text: "Benim yerime İlkOku gider pusulası düzenler." },
      },
      missing: "Ücretli eser için satışın belgesini seçmelisin: fatura ya da gider pusulası.",
      noBilling: "Fatura seçebilmek için önce \"Fatura ve vergi bilgilerim\" sayfasında fatura bilgilerini kaydet.",
      chosen: { invoicing: "Fatura", non_invoicing: "Gider pusulası" },
    },
    submit: "Yayın modelini kaydet",
    saved: "Yayın modeli kaydedildi.",
    invalid: "Ücretsiz veya Ücretli yayın modelini seçmelisin.",
    priceNeeded: "Ücretli eser için 0 TL dışında geçerli bir fiyat gerekir.",
    updated: "Son kayıt güncellemesi",
    confirmed: "Son yürürlük onayı",
    never: "Henüz yok",
  },
  agreement: {
    eyebrow: "4. adım",
    title: "Yazar sözleşmesi",
    text: "Ücretsiz ve ücretli eserlerde güncel İlkOku Yazar Yayın ve Erişim Sözleşmesi kabulü zorunludur.",
    waiting: "Kabul bekliyor",
    notReady: "Hazır değil",
    defaultTitle: "İlkOku Yazar Yayın ve Erişim Sözleşmesi",
    unavailable:
      "Sözleşme şu anda hazır değil. Hukuki inceleme ve gerekli onaylar tamamlanıp aktif edilmeden yazar kabulü veya eser son onayı alınmayacak.",
    acceptedText:
      "Bu sözleşmenin güncel sürümünü kabul ettin. Kabul tarihi sistem kayıtlarında saklanıyor.",
    toggle: "Sözleşmeyi göster / gizle",
    confirmation: "İlkOku Yazar Yayın ve Erişim Sözleşmesi'nin bu sürümünü okudum ve kabul ediyorum.",
    submit: "Sözleşmeyi kabul et",
    saved: "Güncel sözleşme kabulün kaydedildi.",
    unchecked: "Sözleşmeyi kabul etmek için onay kutusunu işaretlemelisin.",
    changed: "Sözleşme metni sen okurken değişti. Sayfayı yenileyip güncel metni oku.",
    locked: "Bu sözleşme sürümüne ait önceki kaydın kilitli. Kayıt değiştirilmedi; yönetim kontrolü gerekiyor.",
  },
  final: {
    eyebrow: "5. adım",
    title: "Eser bazlı son onay",
    text: "Bu onay, eserin o andaki erişim planını, yayın modelini ve sözleşme sürümünü değiştirilemez geçmiş kaydı olarak saklar.",
    ready: "✓ Satışa Hazır",
    readyText:
      "Eser 0 TL edinim için hazır. Gerçek ödeme sistemi açıldığında fiyatı güncelleyip normal ücretli satışa geçebilirsin.",
    onSale: "✓ Satış Aktif",
    published: "✓ Yayında",
    sellerWait: "Satıcı onayı bekleniyor",
    sellerWaitText:
      "Son onayın kaydedildi. İlkOku yönetimi satıcı kimliğini ve eserin satış yetkisini belgeyle onaylayınca okurlar eseri satın alabilir; Kilitli bölümler o zamana kadar kapalı kalır. Bu ekranda yapman gereken başka bir adım yok; istenen belgeleri ve onayın durumunu yönetime sorabilirsin.",
    sellerContact: "İletişim sayfasını aç",
    lockedInFree: (count: number) => `${count} bölüm (ücretsiz eserde açık kalır)`,
    lockWarning: (count: number) =>
      `Dikkat: “Satışa hazırla”ya bastığın an Kilitli seçtiğin ${count} bölüm okurlara kapanır. Şu an okuyanlar da bu bölümleri ancak eseri edinince açabilir.`,
    termsWait:
      "Ücretli satış şu anda onaylanamıyor: okurun Dijital İçerik Satın Alma Koşulları henüz yürürlükte değil. Planın ve fiyatın kayıtlı; bölümlerin okurlara açık kalmaya devam ediyor.",
    confirmFree: "Bu eserin yukarıdaki koşullarla yayımlanmasını onaylıyorum.",
    confirmZero:
      "Bu eserin ücretli model, 0 TL hazırlık fiyatı ve yukarıdaki erişim planıyla satış altyapısına hazırlanmasını onaylıyorum.",
    confirmPrice: (price: string) => `Bu eserin ${price} fiyatı ve yukarıdaki erişim planıyla kaydedilmesini onaylıyorum.`,
    submitFree: "Yayına aç",
    submitPaid: "Satışa hazırla",
    missing: "Son onay için bölüm erişim planı, yayın modeli ve güncel sözleşme kabulünün tamamlanması gerekir.",
    saved: "Eserin yayın ve erişim ayarları onaylandı.",
    unchecked: "Eser bazlı son onay kutusunu işaretlemelisin.",
  },
};

export const couponsPage = {
  seoTitle: "Kuponlar | İlkOku",
  eyebrow: "Satış & Erişim",
  title: "Kuponlar",
  text: "Ücretli eserlerin için indirim kuponu oluştur, kullanımını izle ve gerektiğinde tek tıkla duraklat.",
  back,
  stats: { works: "Ücretli eser", total: "Toplam kupon", active: "Aktif kupon", usage: "Toplam kullanım" },
  notice:
    "Kuponlar yazarın ücretli eserlerinde oluşturulabilir. Ancak 0 TL hazırlık fiyatında kupon ek indirim sağlamaz. Pozitif fiyatlı eserlerde kupon son tutarı 0 TL yapıyorsa banka veya kart kullanılmadan edinim yapılır; diğer tutarlar için tahsilat kapalıdır.",
  create: {
    eyebrow: "Yeni kupon",
    title: "Yazar kuponu oluştur",
    text: "Yazar kuponundaki indirim yazar tarafından finanse edilir. Hakediş, kupon uygulandıktan sonraki satış tutarı üzerinden hesaplanır.",
    badge: "Yazar finansmanlı",
    empty: "Kupon oluşturmak için önce eserini Ücretli modelde hazırlamalısın.",
    submit: "Kupon oluştur",
    saved: "Kupon oluşturuldu.",
  },
  fields: {
    work: "Eser",
    chooseWork: "Ücretli eser seç",
    code: "Kupon kodu",
    codeHint: "3–32 karakter · harf, rakam, - ve _ kullanabilirsin.",
    type: "İndirim türü",
    percent: "Yüzde (%)",
    fixed: "Sabit tutar (TL)",
    value: "İndirim değeri",
    valueHint: "Yüzde seçtiysen örn. 20; sabit tutarda TL değeri gir.",
    startsAt: "Başlangıç tarihi",
    endsAt: "Bitiş tarihi",
    totalLimit: "Toplam kullanım limiti",
    unlimited: "Sınırsız",
    userLimit: "Kullanıcı başına",
  },
  errors: {
    code: "Kupon kodu 3-32 karakter olmalı ve yalnız İngilizce harf, rakam, - veya _ içermeli.",
    work: "Kupon yalnız ücretli olarak hazırlanmış bir eser için oluşturulabilir.",
    value: "İndirim değeri geçerli değil.",
    dates: "Tarihler geçerli değil; bitiş tarihi başlangıç tarihinden önce olamaz.",
    ended: "Bitiş tarihi geçmiş bir gün olamaz.",
    userLimit: "Kullanıcı başına limit, toplam kullanım limitinden büyük olamaz.",
    limit: "Kullanım limiti 1 veya daha büyük bir sayı olmalı.",
    taken: "Bu kupon kodu zaten kullanılıyor.",
    notFound: "Kupon bulunamadı.",
  },
  list: {
    eyebrow: "Kupon geçmişi",
    title: "Kuponlarım",
    empty: "Henüz kupon oluşturmadın.",
    noWork: "Eser seçilmedi",
    forever: "Süresiz",
    active: "Aktif",
    paused: "Pasif",
    ended: "Süresi doldu",
    pause: "Pasife al",
    activate: "Aktif et",
    perUser: "Kişi başına",
    note: "Oluşturduğun kuponun değerleri değişmez. Yanlış yazdıysan pasife alıp yeni bir kodla yeniden oluştur.",
  },
};

export const earningsPage = {
  seoTitle: "Satış Kazancı Önizlemesi | İlkOku",
  eyebrow: "Satış öncesi · Bilgilendirme",
  title: "Yazar kazancı hesaplama örneği",
  text: "Satıcı sensin, okur alıcıdır; İlkOku aracı ve komisyoncudur. Kazancın, satış bedelinden komisyon düşüldükten sonra hesaplanır. Faturalı ve uygun faturasız telif seçeneklerinin örneklerini karşılaştır.",
  back,
  zero: "Şu anda 0 TL ile kazanç hesaplama ekranı hazır: satış bedeli, komisyon ve koşullu aracılık örnekleri 0,00 TL görünür. Tutarı değiştirerek ilerideki fiyatlandırmayı önizleyebilirsin. Bu ekran sipariş, hakediş veya para transferi oluşturmaz.",
  notice:
    "İlkOku aracı ve komisyoncudur, eserin satıcısı yazardır. Yazara kalan örnek tutar, KDV hariç satış bedelinden komisyon düşülerek hesaplanır. Bu sayfa yalnızca varsayımsaldır. Vergi ve belge uygunluğu ayrıca doğrulanır; burada gerçek hakediş, fatura, gider pusulası veya ödeme oluşturulmaz.",
  form: {
    title: "1. Eser, komisyon ve örnek satış fiyatı",
    work: "Eser (isteğe bağlı)",
    noWork: "Eser seçmeden yazar/genel oranıyla hesapla",
    price: "KDV hariç satış bedeli (TL)",
    invalidPrice: "Bu tutar okunamadı. 149,90 ya da 1.250,50 gibi yaz.",
    submit: "Hesaplamayı yenile",
    unknownWork:
      "Seçilen eser bu yazar hesabına ait değil veya önizleme listesinde yok. Eser oranı uygulanmadı; yazara özel veya genel oran gösteriliyor.",
  },
  sources: { work: "Esere özel", author: "Yazara özel", general: "Genel" },
  basis: {
    saved:
      "Seçilen eserin KDV hariç olarak kaydedilmiş mevcut fiyatı kullanıldı. Bu güncel önizleme, geçmiş siparişin fiyatını veya komisyon oranını değiştirmez.",
    noPrice:
      "Bu eserin KDV hariç kaydedilmiş bir fiyatı yok. Yalnız elle girilen varsayımsal tutar hesaplandı.",
    manual:
      "Henüz bir eser seçilmedi. Yazar/genel komisyon oranı ile elle girilen varsayımsal fiyat hesaplandı. Gerçek ödeme tutarı ve sipariş kayıtları etkilenmez.",
  },
  resultEyebrow: "2. Yazar hakedişi",
  invoice: {
    title: "Faturalı yazar",
    text: "Satıcı sensin. Faturanı İlkOku'ya, komisyon düşüldükten sonra kalan tutar üzerinden kesersin. Ek aracılık yok.",
  },
  receipt: {
    title: "Faturasız / gider pusulasına uygun yazar",
    text: "Yazar fatura kesmez; onun için İlkOku gider pusulası düzenler. Komisyon sonrası telif, koşullu %5 hizmet bedeli ve vergi kesintileri ayrı incelenir.",
  },
  warning:
    "Stopaj, KDV ve varsa ayrı hizmet bedeli yazarın vergi durumuna göre değişir; buradaki oranlar örnektir. İlkOku bu ekrandan fatura veya mali belge düzenlemez. 0 TL siparişlerde gerçek para tahsilatı veya telif ödemesi oluşturulmaz.",
  billing: "Belge ve vergi açıklamaları",
  income: "Gerçek kayıtları Gelirler'de görüntüle",
};

export const invoiceStatus = { invoicing: "Faturalı", non_invoicing: "Faturasız" };

export const billingPage = {
  seoTitle: "Fatura ve Vergi Bilgilerim | İlkOku",
  eyebrow: "Yazar · Ödeme öncesi bilgiler",
  title: "Fatura ve Vergi Bilgilerim",
  text: "Faturalı mı faturasız mı çalıştığını seç ve varsa fatura bilgilerini kaydet.",
  back,
  legend: "Fatura düzenleme durumun",
  options: {
    invoicing: {
      label: "Faturalıyım, vergi mükellefiyim",
      text: "Fatura veya uygun mali belge düzenleyebiliyorum.",
    },
    non_invoicing: {
      label: "Faturasızım, fatura düzenlemiyorum",
      text: "Gelir ve gider pusulası uygunluğu ayrıca değerlendirilecek.",
    },
  },
  details: {
    title: "Fatura bilgilerim",
    text: "Bu alanları faturada kullanılmasını istediğin resmî bilgilere göre doldur.",
    name: "Ad soyad / şirket unvanı",
    taxNumber: "Vergi / T.C. kimlik numarası",
    taxOffice: "Vergi dairesi",
    address: "Fatura adresi",
  },
  noInvoice:
    "Fatura düzenlemediğini beyan ettin. Bu seçim için fatura numarası, vergi dairesi veya fatura adresi girmen gerekmiyor.",
  choose: "Devam etmek için faturalı veya faturasız durumunu seç.",
  notice:
    "Bu seçim vergi durumuna ilişkin kendi beyanındır; otomatik mükellefiyet doğrulaması, fatura düzenleme veya ödeme işlemi gerçekleştirmez.",
  submit: "Fatura durumumu ve bilgilerimi kaydet",
  saved: "Fatura durumun ve bilgilerin kaydedildi.",
  taxNumber: "Bu vergi / T.C. kimlik numarası geçerli değil. Rakamları kontrol et.",
  incomplete:
    "Faturalı seçeneği için unvan, 10 veya 11 rakamlı vergi/kimlik numarası, vergi dairesi ve adres bilgilerini tamamla.",
};

export const incomePage = {
  seoTitle: "Gelirler | İlkOku",
  eyebrow: "Yazar finans görünümü",
  title: "Gelirler",
  text: "Satış hacmi, kesinti hareketleri, hakediş ve ödeme durumlarını kendi eserlerin için izleyebilirsin.",
  badge: "Ödeme sistemi hazırlanıyor",
  payouts: "Ödemelerim",
  billing: {
    label: "Fatura durumum",
    unknown: "Henüz belirtilmedi",
    text: "Bu yalnız kendi beyanındır; mali belge incelemesi veya hakediş onayı değildir.",
    link: "Fatura ve vergi bilgilerimi görüntüle veya güncelle",
  },
  stats: { gross: "Toplam satış", deductions: "Kesintiler", net: "Net kazancım" },
  balance: { pending: "Bekleyen", available: "Ödenebilir", processing: "Ödeme sürecinde", paid: "Ödenen" },
  rates:
    "Genel komisyon %15'tir; yazara veya esere özel oran varsa o uygulanır. Uygun faturasız telifte ayrıca %5 aracılık hizmeti, stopaj ve KDV varsayımlarını satış öncesinde karşılaştırabilirsin. Bu önizleme gerçek muhasebe hareketi oluşturmaz.",
  ratesLink: "Kazanç hesaplama örneği",
  source:
    "Bu ekran İlkOku'da oluşan gerçek satış ve yazar bakiye kayıtlarını gösterir. Komisyon veya vergi oranı burada yeniden hesaplanmaz; yalnızca kaydedilmiş finans hareketleri görüntülenir.",
  works: {
    eyebrow: "Eser bazında",
    title: "Gelir özeti",
    text: "Brüt satış, ödeme hizmeti ücreti, İlkOku hizmet payı, iade, vergi / stopaj ve net hakediş ayrı gösterilir.",
    empty: "Henüz eser bazında finans hareketi oluşmadı.",
  },
  orders: {
    eyebrow: "Satış geçmişi",
    title: "Son siparişler",
    text: "Okurun ödeme bilgileri gösterilmez. Yalnızca eser, sipariş ve satış anındaki finans özeti görünür.",
    empty: "Henüz satış kaydı yok.",
    status: { paid: "Ödendi", refunded: "İade edildi" },
    coupons: { author: "Yazar kuponu", platform: "İlkOku kuponu" },
    sources: { work: "Eser", author: "Yazar", global: "Genel" } as Record<string, string>,
    noRate: "Kayıt yok",
  },
};

export const payoutsPage = {
  seoTitle: "Ödemelerim | İlkOku",
  eyebrow: "Yazar · Ödeme takibi",
  title: "Ödemelerim",
  text: "Hakediş bakiyenin durumunu ve yalnızca sana ait ödeme kayıtlarını görüntüleyebilirsin.",
  back: "Gelirlere dön",
  notice:
    "Bu sayfa yalnızca mevcut kayıtları gösterir. Gerçek banka transferi bu ekrandan başlatılamaz. 0 TL deneme erişimleri ödeme veya hakediş kaydı değildir.",
  history: {
    eyebrow: "Yazar ödeme geçmişi",
    title: "Son ödeme kayıtlarım",
    text: "En yeni 100 ödeme kaydı listelenir. Sadece sistemde kayıtlı durumlar gösterilir; burada ödeme, tahakkuk veya fatura oluşturulmaz.",
    empty: "Henüz gerçek ödeme kaydın yok. 0 TL deneme erişimleri bu listeye ve ödeme bakiyene dahil edilmez.",
    noMethod: "Belirtilmedi",
  },
  status: { pending: "Bekliyor", processing: "İşleniyor", paid: "Ödendi", failed: "Başarısız", held: "Bloke" },
  billing: billingLink,
};
