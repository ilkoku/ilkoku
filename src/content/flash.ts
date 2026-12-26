/** Başka sayfaya geçerken biten işin sonucu; geçilen sayfanın altında bir kez görünür. */
export const flashes = {
  registered:
    "Hoş geldin, üyeliğin açıldı. E-posta adresini doğrulaman için bir bağlantı gönderdik; gelen kutuna bakmayı unutma.",
  reader: "Artık okur alanındasın. Okuma listen ve favorilerin bıraktığın gibi duruyor.",
  accountClosed: "Hesabın kapatıldı. Onay e-postasını adresine gönderdik; dilediğin zaman destek@ilkoku.com adresinden bize ulaşabilirsin.",
  writer: "Artık yazarsın. İlk eserini “Yeni Eser” ile oluşturabilirsin. Okuma listen ve favorilerin saklanıyor.",
} as const;

export type FlashName = keyof typeof flashes;
