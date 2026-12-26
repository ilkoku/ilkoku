import "server-only";

import { appUrl, type Letter } from "./letter";

type SentContract = { id: string; title: string };

const closing = "Bu e-posta sözleşme metnini içermez.";
const open = (id: string) => ({ label: "Sözleşmeyi görüntüle", url: `${appUrl}/sozlesmelerim/${id}` });

export const contractLetter = ({ id, title }: SentContract): Letter => ({
  template: "user_contract_sent",
  subject: `İlkOku · Yeni sözleşme: ${title}`,
  title: "Yeni sözleşmeniz var",
  paragraphs: [
    `${title} inceleme ve yanıtınız için İlkOku hesabınıza gönderildi.`,
    "Sözleşmenin tam ve değişmez kopyasını hesabınızdan görüntüleyebilirsiniz.",
  ],
  action: open(id),
  closing,
});

export const contractReminderLetter = ({ id, title }: SentContract): Letter => ({
  template: "user_contract_reminder",
  subject: `İlkOku · Sözleşme hatırlatması: ${title}`,
  title: "Sözleşme yanıtınız bekleniyor",
  paragraphs: [
    `“${title}” İlkOku hesabınızda hâlâ yanıtınızı bekliyor.`,
    "Metni hesabınızdan yeniden inceleyip kabul veya ret kararınızı verebilirsiniz.",
  ],
  action: open(id),
  closing,
});

export const publishingContractLetter = ({ id, work }: { id: string; work: string }): Letter => ({
  template: "publishing_contract_sent",
  subject: `İlkOku · Yayın sözleşmeniz geldi: ${work}`,
  title: "Yayın sözleşmeniz geldi",
  paragraphs: [
    `${work} eseriniz için yayın sözleşmesinin koşulları hazırlandı.`,
    "Telif oranını, hak süresini ve ek koşulları okuyup kabul ya da ret kararınızı hesabınızdan verebilirsiniz.",
  ],
  action: { label: "Koşulları görüntüle", url: `${appUrl}/yayinevleri#surec-${id}` },
});

type SellerLetter = { template: string; title: string; work?: string; message: string };

export const sellerLetter = ({ template, title, work, message }: SellerLetter): Letter => ({
  template,
  subject: `İlkOku · ${title}${work ? `: ${work}` : ""}`,
  title,
  paragraphs: [message],
  action: { label: "Satış ayarlarını aç", url: `${appUrl}/satis-erisim` },
});
