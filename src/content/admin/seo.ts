import type { Problem } from "@/lib/admin/seo";

import { adminPaths } from "./navigation";

export const seoPaths = { scan: adminPaths.seo, page: `${adminPaths.seo}/sayfa` };

export const seoTabs = {
  label: "SEO denetimi sayfaları",
  links: [
    { label: "Site taraması", href: seoPaths.scan },
    { label: "Sayfa denetimi", href: seoPaths.page },
  ],
};

export const problemLabels: Record<Problem["code"], string> = {
  unreachable: "Sayfa yanıt vermedi",
  status: "Sayfa beklenen yanıtı vermedi",
  noindex: "Sayfa arama motorlarına kapalı",
  noTitle: "Başlığı yok",
  longTitle: "Başlığı uzun, arama sonucunda kesilir",
  noDescription: "Açıklaması yok",
  longDescription: "Açıklaması uzun, arama sonucunda kesilir",
  shortDescription: "Açıklaması kısa",
  noCanonical: "Asıl adresi yazılmamış",
  otherCanonical: "Asıl adres olarak başka bir sayfa yazıyor",
  headings: "Tek bir ana başlığı olmalı",
  imagesWithoutAlt: "Açıklaması yazılmamış görsel var",
  brokenData: "Yapılandırılmış verisi okunamıyor",
};

export const closedSite = {
  title: "Site şu an arama motorlarına kapalı",
  text: "NEXT_PUBLIC_NOINDEX açık olduğu için hiçbir sayfa aramalarda çıkmaz. Yayına geçerken kapat.",
};

export const scanPage = {
  seoTitle: "SEO denetimi | Yönetim",
  eyebrow: "Arama görünürlüğü",
  title: "SEO denetimi",
  text: "Site haritasındaki bütün sayfaları tara; eksik başlıkları, kırık bağlantıları ve kimsenin bağlanmadığı sayfaları gör.",
  panel: "Site taraması",
  note: "Tarama yalnız okur, hiçbir şeyi değiştirmez. Sürerken bu sayfayı açık tut.",
  start: (count: number) => `${count} sayfayı tara`,
  again: "Yeniden tara",
  stop: "Durdur",
  download: "Raporu indir",
  csv: ["Sayfa", "Başlık ya da bağlantıyı veren sayfalar", "Bulgu"],
  progress: "Tarama ilerlemesi",
  steps: { pages: "Sayfalar okunuyor", links: "Bağlantılar deneniyor" },
  failed: "Tarama yarıda kaldı. Bağlantını kontrol edip yeniden başlat.",
  metrics: {
    pages: "Taranan sayfa",
    errors: "Düzeltilecek sayfa",
    broken: "Kırık bağlantı",
    unlinked: "Bağlantı almayan sayfa",
  },
  errors: { title: "Düzeltilecek sayfalar", empty: "Düzeltilecek sayfa bulunmadı." },
  advice: { title: "İyileştirme önerileri", empty: "Öneri yok." },
  broken: {
    title: "Kırık bağlantılar",
    empty: "Kırık bağlantı bulunmadı.",
    noAnswer: "yanıt yok",
    sources: "Bağlantının olduğu sayfalar",
  },
  unlinked: { title: "Bağlantı almayan sayfalar", empty: "Her sayfaya en az bir sayfadan bağlantı var." },
  titles: { title: "Aynı başlığı taşıyan sayfalar", empty: "Yinelenen başlık yok." },
};

export const pageAudit = {
  seoTitle: "Sayfa denetimi | Yönetim",
  eyebrow: "Arama görünürlüğü",
  title: "Sayfa denetimi",
  text: "Bir sayfanın, giriş yapmamış ziyaretçiye ve arama motoruna nasıl göründüğünü incele.",
  form: {
    title: "Sayfayı seç",
    label: "Sayfanın adresi",
    hint: "Sitenin içinden bir adres, ör. /nasil-calisir",
    submit: "Denetle",
  },
  invalid: "Adres / ile başlamalı ve bu sitede olmalı, ör. /nasil-calisir",
  preview: "Arama sonucunda görünüşü",
  problems: { title: "Bulgular", empty: "Sorun bulunmadı." },
  details: "Sayfanın bilgileri",
  facts: {
    status: "Yanıt",
    noAnswer: "Yanıt yok",
    canonical: "Asıl adres",
    heading: "Ana başlık",
    images: "Görsel",
    links: "Site içi bağlantı",
    data: "Yapılandırılmış veri",
  },
};
