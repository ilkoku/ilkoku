import "server-only";

import { publisherPaths } from "@/content/publisher";
import type { ShareEntity } from "@/lib/publisher/types";
import type { InterestKind } from "@/lib/publisher/interests";

import { appUrl, type Letter } from "./letter";

const action = (label: string, path: string) => ({ label, url: appUrl + path });

const decisions = {
  reviewing: { subject: "Eser başvurunuz inceleniyor", text: "Yayınevi eser başvurunuzu incelemeye aldı." },
  accepted: { subject: "Eser başvurunuz kabul edildi", text: "Yayınevi eser başvurunuzu kabul etti." },
  rejected: { subject: "Eser başvurunuz sonuçlandı", text: "Yayınevi eser başvurunuzu sonuçlandırdı." },
};

export type Decision = keyof typeof decisions;

export const decisionLetter = (decision: Decision, submission: { id: string; work: string; note: string | null }): Letter => ({
  template: `publisher_submission_${decision}`,
  subject: `${decisions[decision].subject}: ${submission.work}`,
  title: decisions[decision].subject,
  paragraphs: [
    `${submission.work}: ${decisions[decision].text}`,
    ...(submission.note ? [`Yayınevi notu: ${submission.note}`] : []),
  ],
  action: action("Başvuru durumunu görüntüle", `/yayinevleri#surec-${submission.id}`),
});

export const offerLetter = (publisher: string, work: string): Letter => ({
  template: "publisher_offer_received",
  subject: `Yeni yayınevi teklifi: ${work}`,
  title: "Yeni yayınevi teklifi",
  paragraphs: [
    `${publisher}, ${work} eseriniz için yayın teklifi gönderdi.`,
    "Teklifi inceleyip kabul edebilir ya da reddedebilirsiniz.",
  ],
  action: action("Teklifi görüntüle", "/yayinevleri"),
});

type Invitation = { publisher: string; inviter: string; role: string; permissions: string[]; url: string };

export const teamInvitationLetter = ({ publisher, inviter, role, permissions, url }: Invitation): Letter => ({
  template: "publisher_team_invitation",
  subject: `${publisher} ekip daveti`,
  title: "Yayınevi ekip daveti",
  paragraphs: [
    `${inviter}, sizi ${publisher} yayınevi ekibine davet etti.`,
    `Ekip rolü: ${role}`,
    `Bu çalışma alanındaki yetkileriniz: ${permissions.join(", ")}`,
  ],
  action: { label: "Daveti kabul et", url },
  closing: "Bu güvenli bağlantı 7 gün geçerlidir.",
});

export const invitationAcceptedLetter = (publisher: string, member: string): Letter => ({
  template: "publisher_team_invitation_accepted",
  subject: `${publisher} ekip daveti kabul edildi`,
  title: "Yayınevi ekip daveti kabul edildi",
  paragraphs: [`${member}, ${publisher} ekip davetini kabul etti.`],
  action: action("Ekip üyelerini görüntüle", publisherPaths.team),
});

export const reportReadyLetter = (work: string): Letter => ({
  template: "publisher_editor_report_ready",
  subject: `Editör raporu hazır: ${work}`,
  title: "Editör raporu hazır",
  paragraphs: [`${work} için istediğiniz editör incelemesi tamamlandı. Raporu Editör Talepleri alanında okuyabilirsiniz.`],
  action: action("Raporu görüntüle", publisherPaths.requests),
});

const anonymous = "Yayınevi kimliği bu aşamada anonim tutulur.";

/** Yazara giden ilgi haberleri; hangi yayınevi olduğu söylenmez. */
export const interestNews: Record<InterestKind, { template: string; title: string; message: (work: string) => string }> = {
  "work-like": {
    template: "author_publisher_work_liked",
    title: "Bir yayınevi eserinizi beğendi",
    message: (work) => `${work} adlı eseriniz bir yayınevi tarafından beğenildi. ${anonymous}`,
  },
  "work-favorite": {
    template: "author_publisher_work_favorited",
    title: "Bir yayınevi eserinizi favoriledi",
    message: (work) => `${work} adlı eseriniz bir yayınevi tarafından kurumsal favorilere eklendi. ${anonymous}`,
  },
  "author-like": {
    template: "author_publisher_author_liked",
    title: "Bir yayınevi profilinizi beğendi",
    message: () => `Bir yayınevi yazar profilinizi beğendi. ${anonymous}`,
  },
  "author-favorite": {
    template: "author_publisher_author_favorited",
    title: "Bir yayınevi profilinizi favoriledi",
    message: () => `Bir yayınevi yazar profilinizi kurumsal favorilerine ekledi. ${anonymous}`,
  },
  "author-follow": {
    template: "author_publisher_followed",
    title: "Bir yayınevi sizi takip etmeye başladı",
    message: () => `Bir yayınevi yazar profilinizi takip etmeye başladı. ${anonymous}`,
  },
};

export const interestLetter = (kind: InterestKind, message: string, path: string): Letter => ({
  template: interestNews[kind].template,
  subject: interestNews[kind].title,
  title: interestNews[kind].title,
  paragraphs: [message],
  action: action("İlkOku hesabınızı açın", path),
});

type Share = { publisher: string; kind: ShareEntity; title: string; note: string; path: string };

export const shareLetter = ({ publisher, kind, title, note, path }: Share): Letter => ({
  template: "publisher_discovery_share_email",
  subject: `${publisher} bir ${kind === "work" ? "eser" : "yazar"} paylaştı`,
  title: `${publisher} sizinle bir İlkOku kaydı paylaştı`,
  paragraphs: [`${title}, incelemeniz için paylaşıldı.`, note],
  action: action("Paylaşılan kaydı aç", path),
});
