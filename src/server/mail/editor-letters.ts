import "server-only";

import { reviewPaths } from "@/content/editor";

import { appUrl, sendLetter, type Letter, type Recipient } from "./letter";

export type Envelope = { to: Recipient; letter: Letter };

/** Biri gidemese de diğerleri gönderilir. */
export const post = (envelopes: Envelope[]) =>
  Promise.allSettled(envelopes.map(({ to, letter }) => sendLetter(to, letter)));

const authorAction = { label: "Editör sürecini görüntüle", url: `${appUrl}/geri-bildirimler` };
const editorAction = (label: string, path: string) => ({ label, url: appUrl + path });

const authorSteps = {
  author_editor_claimed: {
    subject: "Eseriniz editör incelemesine alındı",
    title: "Editör incelemesi başladı",
    text: "profesyonel editör incelemesi başladı.",
  },
  author_editor_first_completed: {
    subject: "Birinci editör incelemesi tamamlandı",
    title: "Birinci editör raporu tamamlandı",
    text: "birinci editör raporu tamamlandı. Eseriniz ikinci editör aşamasında.",
  },
  author_editor_completed: {
    subject: "Profesyonel editör incelemesi tamamlandı",
    title: "Editör incelemesi tamamlandı",
    text: "profesyonel editör incelemesi tamamlandı. Raporunuzu görüntüleyebilirsiniz.",
  },
  author_second_editor_assigned: {
    subject: "Eseriniz ikinci editöre atandı",
    title: "İkinci editör atandı",
    text: "ikinci editör görevi bir platform editörüne atandı.",
  },
  author_second_editor_started: {
    subject: "İkinci editör incelemesi başladı",
    title: "İkinci editör incelemesi başladı",
    text: "ikinci editör görevi aldı ve bağımsız inceleme süreci başladı.",
  },
};

export type AuthorStep = keyof typeof authorSteps;

/** Yazara, incelemenin geldiği aşama. */
export function authorLetter(step: AuthorStep, workTitle: string): Letter {
  const { subject, title, text } = authorSteps[step];
  return {
    template: step,
    subject: `${subject}: ${workTitle}`,
    title,
    paragraphs: [`${workTitle} için ${text}`],
    action: authorAction,
  };
}

/** Birinci editöre, devrettiği ikinci incelemenin durumu. */
export const secondReviewLetter = (isCompleted: boolean, workTitle: string): Letter =>
  isCompleted
    ? {
        template: "first_editor_second_review_completed",
        subject: `İkinci editör incelemesi tamamlandı: ${workTitle}`,
        title: "İkinci editör raporu tamamlandı",
        paragraphs: [
          `${workTitle} için ikinci editör bağımsız incelemesini tamamladı. Nihai sonuç yazara iletildi.`,
        ],
        action: editorAction("Editör sürecini görüntüle", reviewPaths.completed),
      }
    : {
        template: "first_editor_second_review_started",
        subject: `İkinci editör görevi alındı: ${workTitle}`,
        title: "İkinci editör süreci başladı",
        paragraphs: [`${workTitle} için ikinci editör görevi aldı ve bağımsız inceleme sürecine başladı.`],
        action: editorAction("Editör sürecini görüntüle", reviewPaths.first),
      };

export const assignmentLetter = (workTitle: string): Letter => ({
  template: "second_editor_assignment",
  subject: `İkinci editör görevi: ${workTitle}`,
  title: "İkinci editör görevi",
  paragraphs: [`${workTitle} eseri ikinci editör incelemesi için size atandı.`],
  action: editorAction("Görevi aç", reviewPaths.second),
});

export const recommendationLetter = (senderName: string, workTitle: string): Letter => ({
  template: "editor_work_recommendation",
  subject: `Editör önerisi: ${workTitle}`,
  title: "Size bir eser önerildi",
  paragraphs: [`${senderName}, ${workTitle} eserini size önerdi.`],
  action: editorAction("Eseri incele", "/editor/onerilenler"),
});

/** `isSecond`: ikinci editörlük görevi; değilse eser önerisiyle gelen üyelik daveti. */
export const invitationLetter = (inviterName: string, workTitle: string, url: string, isSecond = false): Letter => ({
  template: "external_editor_invitation",
  subject: `${isSecond ? "İkinci editör daveti" : "Editör daveti"}: ${workTitle}`,
  title: isSecond ? "İkinci editör daveti" : "İlkOku editör daveti",
  paragraphs: isSecond
    ? [
        `${inviterName}, ${workTitle} eserinin ikinci editörü olmanızı istiyor.`,
        "Eseri birinci editörden bağımsız okur, kendi raporunuzu yazarsınız. Birinci raporu göremezsiniz.",
      ]
    : [`${inviterName}, size ${workTitle} eserini önerdi ve sizi İlkOku'ya editör olarak davet etti.`],
  action: { label: "Daveti kabul et", url },
  closing: "Bu güvenli bağlantı 7 gün geçerlidir.",
});

export const invitationAcceptedLetter = (editorName: string, workTitle: string): Letter => ({
  template: "editor_invitation_accepted",
  subject: `Editör daveti kabul edildi: ${workTitle}`,
  title: "Editör davetiniz kabul edildi",
  paragraphs: [`${editorName}, ${workTitle} eseri için gönderdiğiniz editör davetini kabul etti.`],
  action: editorAction("Eser sürecini görüntüle", reviewPaths.first),
});
