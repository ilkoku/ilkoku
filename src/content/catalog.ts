/** Eser, yazar, tür ve editör dizinlerinin başlık, açıklama ve arama motoru metinleri. */
export const worksPage = {
  path: "/eserler",
  seoTitle: "Eserleri Keşfet | İlkOku",
  seoDescription:
    "İlkOku'da keşfe açık Türkçe eser vitrinlerini tür, yazar ve güncellik bilgileriyle keşfet. Kitapların bölüm sayılarını ve yazar profillerini incele.",
  eyebrow: "KEŞFE AÇIK ESER KÜTÜPHANESİ",
  title: "Yeni bir hikâyenin ilk okuru ol.",
  description:
    "Yazarların keşfe açtığı eser vitrinlerini kayıt olmadan incele ve türüne göre süz. Bölüm okumaları ücretsiz üyelik veya giriş sonrasında açılır.",
  promise: {
    title: "Burada ne bulursun?",
    notes: [
      "Yalnızca aktif yazarlara ait, Türkçe, yayımlanmış ve keşfe açık eserler listelenir.",
      "Taslak, özel ve arşivlenmiş çalışmalar burada görünmez. Bölümleri okumak için giriş yapman gerekir.",
    ],
  },
  routes: [
    { href: "/eserler/yeni", title: "Yeni yayımlananlar", text: "Yayın tarihine göre keşfet" },
    { href: "/eserler/guncellenen", title: "Son güncellenenler", text: "Yakın zamanda değişen eserler" },
    { href: "/yazarlar", title: "Yazarlar", text: "Yazarların keşfe açık eserleri" },
    { href: "/turler", title: "Türler", text: "Yayımlanan eserler, türüne göre" },
  ],
  journey: {
    eyebrow: "İLKOKU’DA KEŞİF",
    title: "Eserden bölüme açık ve anlaşılır yol",
    steps: [
      { title: "Eseri keşfet", text: "Başlık, tanıtım, tür, yazar ve yayın tarihini kayıt olmadan gör." },
      {
        title: "Yayımlanan bölümü oku",
        text: "Yazarın yayımladığı bölümlere ücretsiz okuyucu hesabıyla kalıcı eser bağlantısından ulaş.",
      },
      {
        title: "Topluluğa katıl",
        text: "Okuma ilerlemesi, favori ve geri bildirim araçları için okuyucu hesabı oluştur.",
      },
    ],
  },
};

/** Yalnız arayüz örneği: sayfada da "gerçek yayın değil" diye etiketlenir. */
export const exampleShowcase = {
  eyebrow: "ÖRNEK ESER VİTRİNİ · GERÇEK YAYIN DEĞİL",
  title: "Eserin İlkOku’da böyle görünür.",
  text: "Bu kartlar yalnızca arayüz örneğidir; gerçek yazar veya yayın verisi değildir. Eserinin İlkOku’da nasıl sunulacağını göstermek için hazırlanmıştır.",
  works: [
    {
      tone: "violet",
      genre: "Çağdaş Roman",
      title: "Kıyıdaki Son Işık",
      hook: "Bir sahil kasabasına dönen genç bir kadın, ailesinin yıllardır sakladığı bir hikâyenin izini sürer.",
      detail: "Kapak · tür · tanıtım · bölüm akışı",
    },
    {
      tone: "midnight",
      genre: "Polisiye / Gerilim",
      title: "Saat 03.17",
      hook: "Her gece aynı saatte gelen isimsiz mesajlar, unutulduğu sanılan bir vakayı yeniden açar.",
      detail: "Okur keşfi · yayın görünürlüğü · geri bildirim",
    },
    {
      tone: "lilac",
      genre: "Fantastik / Macera",
      title: "Gölgedeki Harita",
      hook: "Eski bir atlasın kenarına çizilmiş tek bir işaret, iki kardeşi haritalarda olmayan bir yere götürür.",
      detail: "Yazar profili · bölüm yayını · editör yolculuğu",
    },
  ],
  cta: {
    title: "Sıradaki gerçek eser seninki olabilir.",
    text: "Eserini bölüm bölüm yayımla, okurlarla buluş ve editör yolculuğunu başlat.",
    primary: { href: "/kayit?rol=writer", label: "Eserini yayınlamaya başla" },
    secondary: { href: "/yazarlar-icin", label: "Yazarlar için nasıl çalışır?" },
  },
};

export const newWorksPage = {
  path: "/eserler/yeni",
  seoTitle: "Yeni Yayımlanan Eserler | İlkOku",
  description:
    "İlkOku’da son yayımlanan keşfe açık Türkçe eser vitrinlerini keşfet. Yeni eserlerin yazarlarını ve bölüm sayılarını incele.",
  eyebrow: "YENİ YAYINLAR",
  title: "Yeni yayımlanan eserler",
  empty: "Bu ölçütlerde yeni yayımlanmış keşfe açık eser bulunamadı.",
};

export const updatedWorksPage = {
  path: "/eserler/guncellenen",
  seoTitle: "Son Güncellenen Eserler | İlkOku",
  description:
    "İlkOku’da yakın zamanda güncellenen keşfe açık Türkçe eser vitrinlerini ve kitap sayfalarını keşfet. Eserlerin türlerini, yazarlarını incele.",
  eyebrow: "SON GÜNCELLENENLER",
  title: "Son güncellenen eserler",
  empty: "Bu ölçütlerde güncellenmiş keşfe açık eser bulunamadı.",
};

export const authorsPage = {
  path: "/yazarlar",
  seoTitle: "Yazarlar | İlkOku",
  seoDescription:
    "İlkOku’da keşfe açık Türkçe eseri bulunan yazarları ve yayımlanmış eser vitrinlerini keşfet. Yazarların eser türlerini, bölüm sayılarını incele.",
  eyebrow: "YAZAR VİTRİNLERİ",
  title: "Eserden yazara uzanan açık keşif ağı.",
  description:
    "İlkOku'da en az bir eserini okurlara açmış yazarları burada bulursun. Bir yazarı seç, eserlerine bak.",
};

export const genresPage = {
  path: "/turler",
  seoTitle: "Eser Türleri | İlkOku",
  seoDescription:
    "İlkOku’da keşfe açık yayımlanan Türkçe eserleri edebî türlerine göre keşfet. Roman, öykü, bilim kurgu ve diğer türlerdeki kitapları, yazarlarını incele.",
  eyebrow: "EDEBÎ TÜRLER",
  title: "Okuma yolunu türüne göre seç.",
  description:
    "Sevdiğin türü seç, o türde okuyabileceğin eserler gelsin. Yeni bir türde ilk eser yayımlandığında burada yerini alır.",
};

export const editorsPage = {
  path: "/editorler",
  seoTitle: "Editörleri Keşfet | İlkOku",
  seoDescription: 
    "İlkOku'da doğrulanmış editör profillerini, uzmanlıklarını ve editoryal yaklaşımı keşfet; editör modelini ve değerlendirme standartlarını incele.",
  eyebrow: "Editoryal keşif",
  title: "Editörleri keşfet",
  description:
    "Yeni eserlerin gelişimine profesyonel katkı sunan doğrulanmış editörleri tanı. Uzmanlık türlerini ve çalışma biçimlerini kendi sözleriyle anlatıyorlar.",
  note: {
    title: "Gerçek editör, doğrulanmış profil",
    text: "Burada yalnız başvurusu İlkOku yönetimince onaylanmış editörler yer alır.",
  },
  list: { eyebrow: "Doğrulanmış profesyoneller", title: "İlkOku editör ağı" },
  invite: { title: "Editör müsün?", text: "Uzmanlığını yazıp başvur; onaylanınca sen de bu sayfada yer alırsın." },
  empty: {
    eyebrow: "İlk editörlerden biri ol",
    title: "Doğrulanmış editör profilleri yayınlandıkça bu alan büyüyecek.",
    text: "İlk editörlerimizin başvuruları doğrulanıyor. O zamana kadar editörlerin nasıl çalıştığını, bir eseri hangi ölçülerle değerlendirdiğini ve yazarın yolculuğundaki yerini inceleyebilirsin.",
  },
};

/** Arama sonuçları için, tanıtım metninden bağımsız yazılmış eser açıklamaları. */
export const searchDescriptions: Record<string, string | undefined> = {
  "belki-bir-gun-okursun-997b2d1f":
    "Sinan Yılmaz'ın İlkOku'da yayımlanan 'Belki bir gün okursun' adlı romanını keşfet. Eserin yazarını, bölüm bilgilerini ve okuma seçeneklerini incele.",
};
