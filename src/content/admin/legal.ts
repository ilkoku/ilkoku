import { labelsOf, type State } from "./labels";
import type { FilterFields } from "@/lib/admin/filters";

/** Hukuk yönetiminin ilk sayfası: bekleyen işler ve sitenin dayandığı metinler. */
export const legalDesk = {
  seoTitle: "Hukuk masası | Yönetim",
  eyebrow: "Hukuk yönetimi",
  title: "Hukuk masası",
  text: "Sözleşmeler, yayın sözleşmeleri, şablonlar, hukukçu onayları ve yasal metinler burada toplanır.",
  waiting: {
    title: "Bekleyenler",
    toPrepare: { label: "Hazırlanacak yayın sözleşmesi", text: "Yazar ile yayınevi anlaştı, koşullar gönderilmedi." },
    toAnswer: { label: "Yazarın yanıtını bekleyen yayın sözleşmesi", text: "Koşullar yazara gönderildi." },
    contracts: { label: "Yanıt bekleyen sözleşme", text: "Üye henüz kabul ya da ret yanıtı vermedi." },
    templates: { label: "İncelemedeki şablon", text: "Yönetici onayını bekliyor." },
    approvals: { label: "Hukukçu onayı işlenmemiş şablon", text: "Bu sürümler için hukukçu görüşü kaydedilmedi." },
  },
  core: {
    title: "Sitenin dayandığı metinler",
    text: "Üyelik, yazarın satışa çıkması ve okurun satın alması bu üç metin yürürlükteyken çalışır.",
    missing: "Kaydı yok",
    placeholder: "Metni bekleniyor",
    uses: {
      membership: "Yürürlükte değilse yeni üye kaydı yapılamaz.",
      writer: "Yürürlükte değilse yazar eserini satışa açamaz.",
      reader: "Yürürlükte değilse okur eser satın alamaz.",
    },
    columns: { text: "Metin", use: "Ne işe yarar", state: "Durum", lawyer: "Hukukçu onayı" },
  },
};

export const lawyerState = {
  approved: { label: "Hukukçu onayladı", tone: "good" },
  waiting: { label: "Kaydedilmedi", tone: "wait" },
} satisfies Record<string, State>;

export const approvalsPage = {
  seoTitle: "Hukukçu onayları | Hukuk yönetimi",
  eyebrow: "Hukuk yönetimi",
  title: "Hukukçu onayları",
  text: "Hukukçunun incelediği metinleri sürümleriyle kaydet. Onay metni değiştirmez; metin sonradan değişirse yeni sürüm için yeniden onay gerekir.",
  form: {
    title: "Onay kaydet",
    lawyer: "Onayı veren hukukçu",
    date: "Onay tarihi",
    note: "Not",
    placeholder: "Görüşün kapsamı; ör. metinler incelendi, aynı şekilde kullanılabilir.",
    templates: "Onaylanan metinler",
    confirmation: "Hukukçunun işaretli metinleri bu sürümleriyle onayladığını doğruluyorum.",
    submit: "Onayı kaydet",
    saved: "Hukukçu onayı kaydedildi.",
    done: "Bütün metinlerin geçerli sürümünde hukukçu onayı var.",
  },
  excluded: (title: string) =>
    `“${title}” listede yok: içinde henüz sözleşme metni değil, yalnız çalışma notu var. Onaylı metin şablona yazılınca burada görünür.`,
  list: { title: "Kayıtlı onaylar", noun: "onay", empty: "Henüz hukukçu onayı kaydedilmedi." },
  errors: {
    lawyer: "Hukukçunun adı 3 ile 220 karakter arasında olmalı.",
    date: "Geçerli bir onay tarihi seç.",
    future: "Onay tarihi gelecekte olamaz.",
    note: "Not en fazla 4000 karakter olabilir.",
    none: "En az bir metin seç.",
    unconfirmed: "Kaydetmeden önce kutuyu işaretlemelisin.",
    changed: "Seçilen metinlerden biri bu arada değişti ya da onaylandı. Sayfayı yenileyip yeniden dene.",
  },
};

/** Yayın sözleşmesinin aşaması; sözleşmesi olmayan süreç de bir aşamadır. */
export const publishingStatus = {
  none: { label: "Hazırlanacak", tone: "wait" },
  draft: { label: "Taslak", tone: "wait" },
  sent: { label: "Yazarda", tone: "calm" },
  accepted: { label: "Kabul edildi", tone: "good" },
  rejected: { label: "Yazar reddetti", tone: "bad" },
} satisfies Record<string, State>;

export const publishingFilters = {
  arama: { type: "search", label: "Ara", placeholder: "Eser, yazar veya yayınevi" },
  durum: { type: "choice", label: "Aşama", all: "Bütün aşamalar", options: labelsOf(publishingStatus) },
} as const satisfies FilterFields;

export const publishingPage = {
  seoTitle: "Yayın sözleşmeleri | Hukuk yönetimi",
  eyebrow: "Hukuk yönetimi",
  title: "Yayın sözleşmeleri",
  text: "Yazar ile yayınevinin anlaştığı her eser buraya düşer. Koşulları hazırla, yazara gönder, yanıtını izle.",
  list: { title: "Anlaşılan eserler", noun: "süreç", empty: "Bu süzgeçte anlaşılmış eser yok." },
  origin: { publisher_offer: "Yayınevi teklifi", author_submission: "Yazar başvurusu" },
  prepare: "Hazırla",
  open: "Aç",
  back: "Yayın sözleşmelerine dön",
  agreement: { title: "Anlaşma", offer: "Yayınevinin teklif mesajı", application: "Yazarın başvuru mektubu", note: "Yayınevi notu" },
  facts: { author: "Yazar", publisher: "Yayınevi", origin: "Nasıl başladı", updatedAt: "Son güncelleme" },
  terms: {
    title: "Sözleşme koşulları",
    royalty: "Telif oranı (%)",
    royaltyHint: "Yazarın her satıştan alacağı oran.",
    advance: "Avans (TL)",
    advanceHint: "Avans yoksa boş bırak.",
    months: "Hak süresi (ay)",
    territory: "Hak alanı",
    notes: "Ek koşullar",
    notesHint: "Yazar ve yayınevi bu metni görür.",
    save: "Taslağı kaydet",
    saved: "Taslak kaydedildi. Yazar henüz görmüyor.",
    confirmation: "Koşulları yazar ve yayınevinin anlaşmasıyla karşılaştırdım.",
    send: "Yazara gönder",
    sent: "Sözleşme koşulları yazara gönderildi.",
    resend: "Yazar bu koşulları reddetti. Koşulları değiştirip yeni sürüm olarak yeniden gönderebilirsin.",
    values: { royalty: "Telif oranı", advance: "Avans", months: "Hak süresi", territory: "Hak alanı", sentAt: "Gönderim" },
  },
  withdraw: {
    title: "Geri al",
    text: "Yazar henüz yanıt vermedi. Geri alınan sözleşme taslağa döner; düzeltip yeniden gönderebilirsin.",
    submit: "Sözleşmeyi geri al",
    question: "Yazar bu sözleşmeyi şu an okuyor olabilir; geri alınca yanıt veremez. Sözleşme geri alınsın mı?",
    saved: "Sözleşme geri alındı ve taslağa döndü.",
  },
  history: { title: "Süreç geçmişi", empty: "Kayıtlı işlem yok.", system: "Sistem" },
  errors: {
    notFound: "Bu süreç artık açık değil.",
    changed: "Sözleşme bu arada değişti. Sayfayı yenileyip yeniden dene.",
    closed: "Bu sözleşme yazarda ya da kabul edilmiş; koşulları değiştirilemez.",
    unconfirmed: "Göndermeden önce kontrol kutusunu işaretlemelisin.",
    royalty: "Telif oranı 0 ile 100 arasında olmalı; ör. 12,5.",
    advance: "Avans 0 ile 9.999.999 TL arasında olmalı.",
    months: "Hak süresi 1 ile 600 ay arasında olmalı.",
    territory: "Hak alanı 2 ile 180 karakter arasında olmalı.",
    notes: "Ek koşullar en fazla 10.000 karakter olabilir.",
  },
};

/** Yöneticinin, süreci açan bildirimlerinin kayıt türü. */
export const publishingContractEntity = "publishing_contract";

/** Sözleşme ilerledikçe sürecin geçmişine yazılan ve üyelere bildirilen haberler. */
export const publishingNews = {
  sent: { title: "Yayın sözleşmesi yazara gönderildi", message: (work: string) => `"${work}" için yayın sözleşmesi koşulları yazara gönderildi.` },
  received: { title: "Yayın sözleşmen geldi", message: (work: string) => `"${work}" eserinin yayın sözleşmesi koşulları yanıtını bekliyor.` },
  withdrawn: { title: "Yayın sözleşmesi geri alındı", message: (work: string) => `"${work}" için gönderilen sözleşme düzeltilmek üzere geri alındı.` },
  accepted: { title: "Yazar yayın sözleşmesini kabul etti", message: (work: string) => `"${work}" eserinin yazarı yayın sözleşmesi koşullarını kabul etti.` },
  rejected: { title: "Yazar yayın sözleşmesini reddetti", message: (work: string) => `"${work}" eserinin yazarı yayın sözleşmesi koşullarını reddetti.` },
};

export const siteTextsPage = {
  seoTitle: "Yasal metinler | Hukuk yönetimi",
  eyebrow: "Hukuk yönetimi",
  title: "Yasal metinler",
  text: "Sitede herkesin okuduğu yasal metinler. Metin değişince hukukçu onayını yeniden al.",
  list: { title: "Yayındaki metinler", empty: "Metin yok." },
  columns: { text: "Metin", updated: "Son güncelleme", action: "İşlem" },
  edit: "İçerik'te düzenle",
  membership: "Üyelik taahhüdü şablonundan gelir; metni şablon sayfasında yönetilir.",
  changed: "Yayınlanmış değişikliği var",
};
