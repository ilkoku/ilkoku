export const contractStatus = {
  draft: "Taslak",
  sent: "Yeni",
  viewed: "Yanıt bekliyor",
  accepted: "Kabul edildi",
  rejected: "Reddedildi",
  cancelled: "İptal edildi",
};

export const contractsPage = {
  publisherNote: "Eserler için yapılan yayın sözleşmeleri bu listede değil, her eserin kendi sürecinde durur.",
  publisherLink: "Kabul edilen teklifleri aç",
  seoTitle: "Sözleşmelerim | İlkOku",
  eyebrow: "Sözleşme yönetimi",
  title: "Sözleşmelerim",
  text: "İlkOku yönetiminin sana gönderdiği sözleşmeleri burada inceleyebilir ve yanıtlayabilirsin.",
  general: "Genel sözleşme",
  pending: {
    eyebrow: "Aksiyon gerekli",
    title: "Bekleyen sözleşmeler",
    empty: "Bekleyen sözleşmen yok. Yeni bir sözleşme gönderildiğinde bu alanda görünecek.",
    open: "İncele",
  },
  completed: {
    eyebrow: "Geçmiş",
    title: "Tamamlanan sözleşmeler",
    empty: "Henüz tamamlanmış sözleşme yok.",
    open: "Görüntüle",
  },
  /** Yazarın, yönetim dışında kabul ettiği ya da yanıtlayacağı sözleşmeler; metinleri kendi sayfalarındadır. */
  writer: {
    eyebrow: "Eserlerinin sözleşmeleri",
    title: "Yayınevi ve satış sözleşmeleri",
    empty: "Bir yayıneviyle ya da eser satışıyla ilgili sözleşmen yok.",
    publishing: (publisher: string) => `${publisher} yayın sözleşmesi`,
    version: (version: string | number) => `Sürüm ${version}`,
    agreement: "Bütün eserlerin",
    accepted: "Kabul edildi",
  },
};

export const contractPage = {
  seoTitle: "Sözleşme | İlkOku",
  back: "Sözleşmelerime dön",
  eyebrow: "Sözleşme",
  adminNote: "Yönetim notu",
  responseNote: "Yanıt notun",
  response: {
    eyebrow: "Yanıt",
    title: "Sözleşme kararın",
    text: "Karar verildikten sonra bu sürüm kapanır; yeni işlem için yönetimin yeni bir sözleşme göndermesi gerekir.",
    note: "Not — isteğe bağlı",
    placeholder: "Kararınla ilgili açıklama...",
    confirmation:
      "Sözleşme metnini okudum; seçeceğim kabul veya ret kararının İlkOku içinde kalıcı işlem kaydı oluşturacağını anlıyorum.",
    accept: "Kabul et",
    reject: "Reddet",
    disclaimer: "Bu işlem İlkOku içindeki kabul/ret kaydını oluşturur; nitelikli elektronik imza işlemi değildir.",
  },
  closed: "Bu sözleşme artık yanıt beklemiyor.",
  errors: {
    unconfirmed: "Kabul veya ret kararını göndermeden önce karar onay kutusunu işaretlemelisin.",
    invalid: "Sözleşme kararı doğrulanamadı.",
    note: "Not en fazla 3000 karakter olabilir.",
    notFound: "Sözleşme bulunamadı veya artık hesabına ait değil.",
    closed: "Bu sözleşme daha önce sonuçlandırılmış; tekrar yanıt verilemez.",
  },
};

/** Sözleşmeyi gönderen yöneticiye giden bildirim. */
export const contractAnswered = (name: string, isAccepted: boolean) => ({
  title: "Sözleşme yanıtlandı",
  message: `${name} sözleşmeye ${isAccepted ? "kabul" : "ret"} yanıtı verdi.`,
});
