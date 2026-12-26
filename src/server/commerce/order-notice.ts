import "server-only";

import { price } from "@/lib/commerce/money";
import { db } from "@/server/db";
import { sendOrderMail } from "@/server/mail/account-mails";

/** Tamamlanan siparişin özetini okurun e-postasına gönderir. */
export async function mailOrder(orderId: string) {
  const { reader, work, ...order } = await db().order.findUniqueOrThrow({
    where: { id: orderId },
    select: {
      orderNo: true,
      finalAmount: true,
      paidAt: true,
      createdAt: true,
      reader: { select: { email: true, emailVerified: true, fullName: true } },
      work: { select: { title: true } },
    },
  });
  if (!reader.emailVerified) return;
  await sendOrderMail(reader, {
    orderNo: order.orderNo,
    work: work.title,
    total: price(order.finalAmount),
    at: order.paidAt ?? order.createdAt,
  });
}
