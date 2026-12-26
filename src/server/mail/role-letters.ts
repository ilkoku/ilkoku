import "server-only";

import { appUrl, type Letter } from "./letter";

const roles = {
  editor: { name: "Editör", path: "/editor/kesfet" },
  publisher: { name: "Yayınevi", path: "/yayinevi" },
};

const decisions = {
  approved: { subject: "başvurunuz onaylandı", text: "başvurunuz onaylandı. Çalışma alanınıza erişebilirsiniz." },
  changes_requested: { subject: "başvurunuz için düzeltme gerekiyor", text: "başvurunuz için düzeltme gerekiyor." },
  rejected: { subject: "başvurunuz sonuçlandı", text: "başvurunuz mevcut bilgilerle onaylanmadı." },
};

export type LetterRole = keyof typeof roles;
export type RoleDecision = keyof typeof decisions;

export function roleDecisionLetter(role: LetterRole, decision: RoleDecision, note: string | null, extra: string[] = []): Letter {
  const { name, path } = roles[role];
  const { subject, text } = decisions[decision];
  return {
    template: `role_request_${decision}`,
    subject: `${name} ${subject}`,
    title: `${name} ${subject}`,
    paragraphs: [`${name} ${text}`, ...(note ? [`Yönetici notu: ${note}`] : []), ...extra],
    action:
      decision === "approved"
        ? { label: "Çalışma alanını aç", url: appUrl + path }
        : { label: "Başvurunu görüntüle", url: `${appUrl}/hesabim#rol-basvurusu` },
  };
}
