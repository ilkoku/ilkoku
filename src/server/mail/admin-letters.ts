import "server-only";

import type { OrderOutcome } from "@/content/admin/commerce";
import { orderPath } from "@/lib/commerce/paths";

import { appUrl, type Letter } from "./letter";

export const testLetter: Letter = {
  template: "admin_test_email",
  subject: "İlkOku e-posta denemesi",
  title: "E-posta denemesi",
  paragraphs: ["Bu e-postayı yönetim ekranından siz istediniz. Okuyabiliyorsanız gönderim çalışıyor."],
  action: { label: "İlkOku'yu aç", url: appUrl },
};

/** Ulaşmayan bildirimin metni saklanmaz; alıcı güncel durumu hesabından görür. */
export const recoveryTemplate = "email_delivery_recovery_notice";
export const recoveryLetter = (subject: string): Letter => ({
  template: recoveryTemplate,
  subject: `Tekrar bildirim: ${subject}`.slice(0, 500),
  title: "Bildirimini yeniden iletiyoruz",
  paragraphs: ["Daha önce göndermeye çalıştığımız şu bildirim size ulaşmamış olabilir:", subject],
  action: { label: "Bildirimlerimi aç", url: `${appUrl}/bildirimler` },
});

const orderOutcomes: Record<OrderOutcome, { subject: string; text: (work: string) => string }> = {
  cancelled: { subject: "Siparişiniz iptal edildi", text: (work) => `${work} siparişiniz iptal edildi.` },
  refunded: {
    subject: "Siparişiniz iade edildi",
    text: (work) => `${work} siparişiniz iade edildi ve esere erişiminiz kapandı.`,
  },
  rejected: {
    subject: "İade talebiniz sonuçlandı",
    text: (work) => `${work} siparişi için iade talebiniz kabul edilmedi. Eseri okumaya devam edebilirsiniz.`,
  },
};

type DecidedOrder = { outcome: OrderOutcome; orderNo: string; work: string; note: string | null };

/** Yönetimin sipariş kararı, okura. */
export function orderDecisionLetter({ outcome, orderNo, work, note }: DecidedOrder): Letter {
  const { subject, text } = orderOutcomes[outcome];
  return {
    template: `reader_order_${outcome}`,
    subject: `${subject}: ${work}`,
    title: subject,
    paragraphs: [text(work), ...(note ? [`Not: ${note}`] : []), `Sipariş no: ${orderNo}`],
    action: { label: "Siparişi görüntüle", url: `${appUrl}${orderPath(orderNo)}` },
  };
}
