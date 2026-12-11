import { getEmailSiteUrl } from "./config";
import { sendEmail } from "./send-email";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function absoluteUrl(pathname: string) {
  return new URL(pathname, getEmailSiteUrl()).toString();
}

function hourBucket(date = new Date()) {
  return date.toISOString().slice(0, 13);
}

/**
 * Tells the writer that a reader commented on one of their works. At most one
 * email per work per hour: a busy chapter must not flood the writer's inbox,
 * the in-app notification still lists every comment.
 */
export async function sendWriterNewReaderCommentEmail(input: {
  email: string;
  workId: string;
  workTitle: string;
  writerName: string;
}) {
  const targetUrl = absoluteUrl("/yorumlarim");
  const subject = `Eserine yeni okur yorumu: ${input.workTitle}`;

  return sendEmail({
    channel: "system",
    html: `
      <h1>Eserine yeni okur yorumu</h1>
      <p>Merhaba ${escapeHtml(input.writerName)},</p>
      <p><strong>${escapeHtml(input.workTitle)}</strong> eserine yeni bir okur yorumu geldi.</p>
      <p><a href="${escapeHtml(targetUrl)}">Yorumları görüntüle ve yanıtla</a></p>
    `.trim(),
    idempotencyKey: `writer_new_reader_comment:${input.workId}:${hourBucket()}`,
    subject,
    template: "writer_new_reader_comment",
    text: [
      `Merhaba ${input.writerName},`,
      "",
      `${input.workTitle} eserine yeni bir okur yorumu geldi.`,
      targetUrl,
    ].join("\n"),
    to: input.email,
  });
}

export async function sendWriterPublisherOfferEmail(input: {
  email: string;
  publisherName: string;
  submissionId: string;
  workTitle: string;
  writerName: string;
}) {
  const targetUrl = absoluteUrl("/yayinevleri");

  return sendEmail({
    channel: "publisher",
    html: `
      <h1>Yeni yayınevi teklifi</h1>
      <p>Merhaba ${escapeHtml(input.writerName)},</p>
      <p><strong>${escapeHtml(input.publisherName)}</strong>, <strong>${escapeHtml(input.workTitle)}</strong> eserin için yayın teklifi gönderdi.</p>
      <p>Teklifi inceleyip kabul edebilir ya da reddedebilirsin.</p>
      <p><a href="${escapeHtml(targetUrl)}">Teklifi görüntüle</a></p>
    `.trim(),
    idempotencyKey: `publisher_offer_received:${input.submissionId}`,
    subject: `Yeni yayınevi teklifi: ${input.workTitle}`,
    template: "publisher_offer_received",
    text: [
      `Merhaba ${input.writerName},`,
      "",
      `${input.publisherName}, ${input.workTitle} eserin için yayın teklifi gönderdi.`,
      "Teklifi inceleyip kabul edebilir ya da reddedebilirsin.",
      targetUrl,
    ].join("\n"),
    to: input.email,
  });
}

export async function sendPublisherOfferDecisionEmail(input: {
  decision: "accepted" | "rejected";
  email: string;
  fullName: string;
  submissionId: string;
  workTitle: string;
}) {
  const accepted = input.decision === "accepted";
  const subject = accepted
    ? `Teklifiniz kabul edildi: ${input.workTitle}`
    : `Teklifiniz reddedildi: ${input.workTitle}`;
  const detail = accepted
    ? `"${input.workTitle}" eserinin yazarı teklifinizi kabul etti. Sözleşme ve yayın planı adımlarına geçebilirsiniz.`
    : `"${input.workTitle}" eserinin yazarı teklifinizi reddetti.`;
  const targetUrl = absoluteUrl(
    `/yayinevi/basvurular/${encodeURIComponent(input.submissionId)}`,
  );

  return sendEmail({
    channel: "publisher",
    html: `
      <h1>${escapeHtml(accepted ? "Teklifiniz kabul edildi" : "Teklifiniz reddedildi")}</h1>
      <p>Merhaba ${escapeHtml(input.fullName)},</p>
      <p>${escapeHtml(detail)}</p>
      <p><a href="${escapeHtml(targetUrl)}">Teklifi görüntüle</a></p>
    `.trim(),
    idempotencyKey: `publisher_offer_decision:${input.submissionId}:${input.decision}`,
    subject,
    template: `publisher_offer_${input.decision}`,
    text: [`Merhaba ${input.fullName},`, "", detail, targetUrl].join("\n"),
    to: input.email,
  });
}
