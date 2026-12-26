import Link from "next/link";

import { contractPaths, templatePage as page, templateStatus } from "@/content/admin/contracts";
import { templateSteps, transitions, type TransitionName } from "@/lib/contracts/templates";
import { shortDateTime } from "@/lib/format";
import { approveTemplateAction, copySourceAction, deleteTemplateAction, moveTemplateAction } from "@/server/admin/contract-actions";
import type { getTemplate } from "@/server/admin/contract-templates";

import styles from "./admin.module.css";
import contract from "./contracts.module.css";
import { Confirmation, NoteField } from "./fields";
import { InlineForm } from "./InlineForm";
import { Badge, Facts, Notice, Panel } from "./Panel";
import { RecordList } from "./RecordList";
import request from "./request.module.css";

type Template = NonNullable<Awaited<ReturnType<typeof getTemplate>>>;

const dateOrNull = (date: Date | null) => date && shortDateTime(date);
const tones: Partial<Record<TransitionName, "primary" | "danger">> = {
  submit: "primary",
  activate: "primary",
  deactivate: "danger",
};

/** Kaynak taslak: gönderilmez, yalnız çalışma kopyası çıkarılır. */
export function SourceStage({ id, copyId }: Template) {
  const { source } = page;
  return (
    <Panel eyebrow={source.eyebrow} title={source.title}>
      <p className={styles.text}>{source.text}</p>
      {copyId ? (
        <Link className={styles.link} href={`${contractPaths.templates}/${copyId}`}>
          {source.open}
        </Link>
      ) : (
        <InlineForm action={copySourceAction.bind(null, id)} submit={source.convert} tone="primary" />
      )}
    </Panel>
  );
}

/** Çalışma şablonunun aşaması ve bulunduğu aşamada yapılabilecekler. */
export function TemplateStage(template: Template) {
  const { id, version, lifecycleStatus, source, isPlaceholder } = template;
  const { stage } = page;
  const { facts } = stage;
  const { label, tone } = templateStatus[lifecycleStatus];
  const current = templateSteps.findIndex((step) => step === lifecycleStatus);
  const moves = (Object.keys(transitions) as TransitionName[]).filter(
    (name) => transitions[name].from.some((status) => status === lifecycleStatus) && !(name === "activate" && isPlaceholder),
  );

  return (
    <Panel eyebrow={stage.eyebrow} title={stage.title} action={<Badge tone={tone}>{label}</Badge>}>
      <ol className={contract.steps} aria-label={stage.label}>
        {templateSteps.map((step, index) => (
          <li key={step} data-done={index <= current} aria-current={index === current ? "step" : undefined}>
            {templateStatus[step].label}
          </li>
        ))}
      </ol>
      <Facts
        items={[
          { label: facts.approvedBy, value: template.approvedBy },
          { label: facts.approvedAt, value: dateOrNull(template.approvedAt) },
          { label: facts.activatedAt, value: dateOrNull(template.activatedAt) },
          {
            label: facts.source,
            value: source ? (
              <Link className={styles.link} href={`${contractPaths.templates}/${source.id}`}>
                {source.title}
              </Link>
            ) : (
              stage.noSource
            ),
          },
          { label: facts.updatedAt, value: shortDateTime(template.updatedAt) },
        ]}
      />
      {isPlaceholder ? <Notice text={page.placeholder} tone="wait" /> : null}
      {template.isRegistration ? <Notice text={page.registration} tone="wait" /> : null}
      <div className={styles.row}>
        {moves.map((name) => (
          <InlineForm
            key={name}
            action={moveTemplateAction.bind(null, id, version, name)}
            submit={page.transitions[name]}
            tone={tones[name]}
            question={page.questions[name]}
          />
        ))}
        {lifecycleStatus === "draft" && template.createdById && template.evidence.length === 0 ? (
          <InlineForm
            action={deleteTemplateAction.bind(null, id, version)}
            submit={page.remove.submit}
            question={page.remove.question}
            tone="danger"
          />
        ) : null}
      </div>
      <p className={styles.text}>{stage.text}</p>
    </Panel>
  );
}

/** Sürümün onayı ve önceki sürümlerin kayıtları. */
export function TemplateApproval({ id, version, lifecycleStatus, evidence, isApproved, isPlaceholder }: Template) {
  const { approval } = page;
  const canApprove = lifecycleStatus === "review" && !isPlaceholder;

  return (
    <Panel eyebrow={approval.eyebrow} title={approval.title(version)}>
      <p className={styles.text}>{approval.text}</p>
      {canApprove ? (
        <div className={request.fields}>
          <InlineForm action={approveTemplateAction.bind(null, id, version)} submit={approval.submit} tone="primary">
            {isApproved ? null : (
              <NoteField label={approval.note} placeholder={approval.placeholder} minLength={10} maxLength={5000} required />
            )}
            <Confirmation>{approval.confirmation}</Confirmation>
          </InlineForm>
        </div>
      ) : isApproved ? null : (
        <p className={styles.empty}>{approval.waiting}</p>
      )}
      {evidence.length > 0 ? (
        <div className={styles.group}>
          <h3>{approval.history}</h3>
          <RecordList rows={evidence} empty="">
            {({ templateVersion, evidenceType, reviewerLabel, note, createdAt }) => (
              <>
                <div className={styles.row}>
                  <strong>
                    {approval.title(templateVersion)} · {approval.kinds[evidenceType]}
                  </strong>
                  <time dateTime={createdAt.toISOString()}>{shortDateTime(createdAt)}</time>
                </div>
                <p>{note}</p>
                <small>{reviewerLabel}</small>
              </>
            )}
          </RecordList>
        </div>
      ) : null}
    </Panel>
  );
}
