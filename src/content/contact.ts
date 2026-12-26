/** İletişim sayfasının bütün metinleri. */

export const contact = {
  path: "/iletisim",
  title: "İletişim",
  seoTitle: "İletişim | İlkOku",
  seoDescription: "İlkOku ile iletişime geç. Platform kullanımı ve genel sorular için destek kanallarını, başvuru yollarını ve telif bildirimlerine ilişkin bağlantıları öğren.",
  eyebrow: "İlkOku desteği",
  heading: "Bir sorun mu var?",
  highlight: "Bize yaz.",
  summary: "Hesabın, eserin, okuduğun kitap ya da aklına takılan başka bir şey için bize yazabilirsin. Konuyu ne kadar açık yazarsan sana o kadar hızlı yardımcı oluruz.",
  topics: ["Genel sorular", "Hesap & platform", "İş birliği & talepler"],
} as const;

export const shortcuts = {
  eyebrow: "Hızlı yönlendirme",
  title: "Belki cevabı zaten burada.",
  items: [
    {
      icon: "help",
      href: "/yardim",
      title: "Yardım Merkezi",
      text: "Platform kullanımı ve sık karşılaşılan sorular için önce yardım içeriklerine göz at.",
    },
    {
      icon: "copyright",
      href: "/telif-bildirimi",
      title: "Telif Bildirimi",
      text: "Telif ve hak sahipliği bildirimleri için doğrudan bu sayfayı kullan.",
    },
    {
      icon: "shield",
      href: "/topluluk-kurallari",
      title: "Topluluk Kuralları",
      text: "İçerik, davranış ve topluluk standartlarını incele.",
    },
  ],
} as const;

export const message = {
  eyebrow: "Mesajını ilet",
  title: "Ne olduğunu kısaca anlat.",
  text: "Yıldızlı alanları doldur ve isteğini tek mesajda anlat. Bir sorun bildiriyorsan gördüğün hatayı ve hangi sayfada olduğunu da yaz.",
  privacy: {
    title: "Gizliliğini koru",
    text: "Şifre, ödeme bilgisi veya başka hassas kişisel verileri mesaj alanına yazma.",
  },
} as const;

export const contactForm = {
  title: "İletişim formu",
  hint: "Yıldızlı alanlar zorunludur.",
  name: { label: "Ad Soyad", placeholder: "Adın ve soyadın" },
  email: { label: "E-posta", placeholder: "ornek@eposta.com" },
  subject: { label: "Konu", placeholder: "Mesajının konusu" },
  message: { label: "Mesaj", placeholder: "Sana nasıl yardımcı olabiliriz?" },
  consent: "Göndererek mesajınızın talebinizi değerlendirmek amacıyla işlenmesini kabul etmiş olursunuz.",
  submit: "Mesajı gönder",
  sending: "Gönderiliyor…",
};

export const formResults = {
  received: "Mesajın bize ulaştı, teşekkür ederiz. Yanıtımızı yazdığın e-posta adresine göndereceğiz.",
  name: "Adını yaz.",
  email: "Geçerli bir e-posta adresi yaz; ör. ad@ornek.com.",
  subject: "Konu çok uzun.",
  message: "Mesajını yaz.",
  tooMany: "Kısa sürede çok sayıda mesaj gönderildi. On beş dakika sonra yeniden dene.",
};
