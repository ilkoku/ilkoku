import { targetRole, templatePage } from "@/content/admin/contracts";
import type { TargetRole } from "@/lib/contracts/templates";

import { NoteField, SelectField, TextField, toOptions } from "./fields";

type TemplateFieldsProps = { title?: string; description?: string | null; targetRole?: TargetRole; body?: string };

/** Şablonun düzenlenebilen alanları; yeni şablonda boştur. */
export function TemplateFields({ title, description, targetRole: role = "any", body }: TemplateFieldsProps) {
  const texts = templatePage.form;
  return (
    <>
      <SelectField label={texts.role} name="targetRole" options={toOptions(targetRole)} defaultValue={role} />
      <TextField label={texts.title} name="title" maxLength={220} defaultValue={title} isWide required />
      <NoteField label={texts.description} name="description" maxLength={500} defaultValue={description ?? ""} />
      <NoteField
        label={texts.body}
        hint={texts.bodyHint}
        name="body"
        rows={24}
        maxLength={100_000}
        defaultValue={body}
        required
      />
    </>
  );
}
