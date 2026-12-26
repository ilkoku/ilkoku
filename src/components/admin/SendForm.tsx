"use client";

import Link from "next/link";
import { useState } from "react";

import { roleNames } from "@/content/account";
import { contractPaths, contractsOverview, versionText } from "@/content/admin/contracts";
import type { UserRole } from "@/generated/prisma/client";
import { fillTemplate, isForRole } from "@/lib/contracts/templates";
import { sendContractAction } from "@/server/admin/contract-actions";
import type { SendOptions } from "@/server/admin/contracts";

import styles from "./admin.module.css";
import contract from "./contracts.module.css";
import { Confirmation, NoteField, SelectField, TextField, toOptions } from "./fields";
import { InlineForm } from "./InlineForm";
import { Notice } from "./Panel";
import request from "./request.module.css";

const texts = contractsOverview.send;
const nothing = { recipientId: "", templateId: "", workId: "" };
const toChoices = (rows: { id: string; title: string }[]) => rows.map(({ id, title }) => ({ value: id, label: title }));

/** Rolü, kullanıcıyı ve şablonu seçtirir; kullanıcıya gidecek metni göndermeden önce gösterir. */
export function SendForm({ recipients, templates, works, open, today }: SendOptions) {
  const [role, setRole] = useState<UserRole>("writer");
  const [search, setSearch] = useState("");
  const [{ recipientId, templateId, workId }, setSelection] = useState(nothing);
  const select = (change: Partial<typeof nothing>) => setSelection((current) => ({ ...current, ...change }));

  const query = search.trim().toLocaleLowerCase("tr");
  const matching = recipients.filter(
    (person) => person.role === role && `${person.name} ${person.email}`.toLocaleLowerCase("tr").includes(query),
  );
  const fitting = templates.filter((template) => isForRole(template.targetRole, role));
  const recipient = recipients.find(({ id }) => id === recipientId);
  const template = templates.find(({ id }) => id === templateId);
  const available = role === "writer" ? works.filter(({ authorId }) => authorId === recipientId) : works;
  const work = available.find(({ id }) => id === workId);
  const duplicate = open.find(
    (sent) =>
      sent.recipientUserId === recipientId && sent.templateId === templateId && (sent.relatedWorkId ?? "") === workId,
  );

  return (
    <div className={styles.columns}>
      <div className={request.fields}>
        <InlineForm action={sendContractAction} submit={texts.submit} tone="primary" isDisabled={Boolean(duplicate)}>
          <SelectField
            label={texts.role}
            options={toOptions(roleNames)}
            value={role}
            onChange={({ target }) => {
              setRole(target.value as UserRole);
              setSelection(nothing);
            }}
          />
          <TextField
            label={texts.search}
            type="search"
            placeholder={texts.searchPlaceholder}
            value={search}
            onChange={({ target }) => {
              setSearch(target.value);
              select({ recipientId: "", workId: "" });
            }}
          />
          <SelectField
            label={texts.recipient}
            hint={texts.recipientCount(matching.length)}
            name="recipientId"
            empty={texts.recipientEmpty}
            options={matching.map(({ id, name, email }) => ({ value: id, label: `${name} · ${email}` }))}
            value={recipientId}
            onChange={({ target }) => select({ recipientId: target.value, workId: "" })}
            required
          />
          <SelectField
            label={texts.template}
            hint={fitting.length > 0 ? texts.templateHint : texts.noTemplate}
            name="templateId"
            empty={texts.templateEmpty}
            options={toChoices(fitting)}
            value={templateId}
            onChange={({ target }) => select({ templateId: target.value })}
            required
          />
          <SelectField
            label={texts.work}
            hint={texts.workHint}
            name="workId"
            empty={texts.workEmpty}
            options={toChoices(available)}
            value={workId}
            onChange={({ target }) => select({ workId: target.value })}
          />
          <NoteField label={texts.note} hint={texts.noteHint} placeholder={texts.notePlaceholder} maxLength={5000} />
          <Confirmation>{texts.confirmation}</Confirmation>
        </InlineForm>
        {duplicate ? (
          <Notice {...texts.duplicate} tone="wait">
            <Link className={styles.link} href={`${contractPaths.contracts}/${duplicate.id}`}>
              {texts.duplicate.open}
            </Link>
          </Notice>
        ) : null}
      </div>

      <aside className={contract.preview} aria-label={texts.preview}>
        <p className={styles.eyebrow}>{texts.preview}</p>
        {recipient && template ? (
          <>
            <h3>{template.title}</h3>
            <small>
              {versionText(template.version)} · {recipient.name}
            </small>
            <div className={contract.document} tabIndex={0} role="region" aria-label={template.title}>
              {fillTemplate(template.body, {
                ad_soyad: recipient.name,
                eposta: recipient.email,
                rol: roleNames[recipient.role],
                tarih: today,
                eser: work?.title ?? "—",
              })}
            </div>
          </>
        ) : (
          <p className={styles.empty}>{texts.previewEmpty}</p>
        )}
      </aside>
    </div>
  );
}
