import Link from "next/link";
import type { ComponentProps } from "react";

import styles from "@/components/admin/admin.module.css";
import { Confirmation, NoteField, Outside, SelectField, TextField, toOptions } from "@/components/admin/fields";
import { InlineForm } from "@/components/admin/InlineForm";
import { PageHeading } from "@/components/admin/PageHeading";
import { Facts, Metrics, Notice, Panel } from "@/components/admin/Panel";
import { RecordList } from "@/components/admin/RecordList";
import request from "@/components/admin/request.module.css";
import { salesPaths, sellerKind, sellersPage as page } from "@/content/admin/commerce";
import { adminPaths } from "@/content/admin/navigation";
import { shortDate, shortDateTime } from "@/lib/format";
import { requireAdmin } from "@/server/admin/access";
import {
  approveRightsAction,
  createRightsDraftAction,
  createSellerDraftAction,
  rejectRightsAction,
  rejectSellerAction,
  revokeSellerAction,
  verifySellerAction,
} from "@/server/admin/sales-actions";
import { getSellers } from "@/server/admin/sellers";

export const metadata = { title: page.seoTitle };

type Sellers = Awaited<ReturnType<typeof getSellers>>;

const reviewNote = { minLength: 25, maxLength: 1000, required: true };
const sellerKinds = toOptions({ individual: sellerKind.individual, organization: sellerKind.organization });

const EvidenceField = ({ label }: { label: string }) => (
  <TextField label={label} type="url" name="evidenceUrl" pattern="https://.*" placeholder="https://" isWide required />
);

function DraftStep({ authors }: Pick<Sellers, "authors">) {
  const { title, text, noAuthor, fields, submit } = page.draft;
  return (
    <Panel title={title}>
      <p className={styles.text}>{text}</p>
      {authors.length > 0 ? (
        <div className={request.fields}>
          <InlineForm action={createSellerDraftAction} submit={submit} tone="primary" resetOnSuccess>
            <SelectField label={fields.kind} name="kind" options={sellerKinds} empty={page.choose} required />
            <SelectField label={fields.author} name="ownerUserId" options={authors} empty={page.choose} required />
            <TextField label={fields.legalName} name="legalName" minLength={3} maxLength={240} required />
            <TextField label={fields.taxIdentifier} name="taxIdentifier" inputMode="numeric" minLength={10} maxLength={11} required />
            <TextField label={fields.taxOffice} name="taxOffice" maxLength={160} />
            <TextField label={fields.contactEmail} type="email" name="contactEmail" maxLength={320} required />
            <TextField label={fields.contactPhone} type="tel" name="contactPhone" maxLength={32} />
            <NoteField label={fields.legalAddress} name="legalAddress" minLength={12} maxLength={5000} required />
          </InlineForm>
        </div>
      ) : (
        <p className={styles.empty}>{noAuthor}</p>
      )}
    </Panel>
  );
}

type RejectProps = Pick<ComponentProps<typeof InlineForm>, "action"> & { label: string; note: string };

const Reject = ({ label, note, action }: RejectProps) => (
  <details className={styles.details}>
    <summary>{label}</summary>
    <div className={request.fields}>
      <InlineForm action={action} submit={label} tone="danger">
        <NoteField label={note} {...reviewNote} />
      </InlineForm>
    </div>
  </details>
);

function IdentityStep({ pendingParties }: Pick<Sellers, "pendingParties">) {
  const { title, empty, evidence, note, confirm, submit, reject, rejectNote, minor, repeated } = page.identity;
  return (
    <Panel title={title} count={pendingParties.length}>
      <RecordList rows={pendingParties} empty={empty}>
        {(party) => (
          <>
            <strong>{party.legalName}</strong>
            <Facts
              items={[
                { label: page.draft.fields.kind, value: sellerKind[party.kind] },
                { label: page.draft.fields.taxIdentifier, value: party.taxIdentifier },
                { label: page.draft.fields.taxOffice, value: party.taxOffice },
                { label: page.draft.fields.legalAddress, value: party.legalAddress },
                { label: page.draft.fields.contactEmail, value: party.contactEmail },
                { label: page.draft.fields.contactPhone, value: party.contactPhone },
              ]}
            />
            {party.isMinor ? <Notice text={minor} tone="bad" /> : null}
            {party.sameNumber ? <Notice text={repeated(party.sameNumber)} tone="wait" /> : null}
            {party.isMinor ? null : (
              <div className={request.fields}>
                <InlineForm action={verifySellerAction.bind(null, party.id)} submit={submit} tone="primary">
                  <EvidenceField label={evidence} />
                  <NoteField label={note} {...reviewNote} />
                  <Confirmation>{confirm}</Confirmation>
                </InlineForm>
              </div>
            )}
            <Reject label={reject} note={rejectNote} action={rejectSellerAction.bind(null, party.id)} />
          </>
        )}
      </RecordList>
    </Panel>
  );
}

function RightsStep({ pairs }: Pick<Sellers, "pairs">) {
  const { title, text, empty, work, evidence, document, documentHint, validUntil, submit } = page.rights;
  return (
    <Panel title={title}>
      <p className={styles.text}>{text}</p>
      {pairs.length > 0 ? (
        <div className={request.fields}>
          <InlineForm action={createRightsDraftAction} submit={submit} tone="primary" resetOnSuccess>
            <SelectField label={work} name="pair" options={pairs} empty={page.choose} required />
            <TextField label={validUntil} type="date" name="validUntil" />
            <EvidenceField label={evidence} />
            <NoteField
              label={document}
              hint={documentHint}
              name="document"
              rows={5}
              minLength={80}
              maxLength={20_000}
              required
            />
          </InlineForm>
        </div>
      ) : (
        <p className={styles.empty}>{empty}</p>
      )}
    </Panel>
  );
}

const readEvidence = (scope: Sellers["pendingRights"][number]["rightsScope"]) =>
  scope && typeof scope === "object" && "evidenceUrl" in scope ? String(scope.evidenceUrl) : null;

function ApprovalStep({ pendingRights }: Pick<Sellers, "pendingRights">) {
  const { title, empty, note, confirm, submit, reject, rejectNote } = page.approval;
  return (
    <Panel title={title} count={pendingRights.length}>
      <RecordList rows={pendingRights} empty={empty}>
        {({ id, work, legalParty, rightsScope, documentHash, validUntil }) => {
          const evidence = readEvidence(rightsScope);
          return (
            <>
              <strong>
                {work.title} · {legalParty.legalName}
              </strong>
              <Facts
                items={[
                  { label: "Belge", value: evidence ? <Outside url={evidence} /> : null },
                  { label: "Belge metninin özeti (SHA-256)", value: documentHash },
                  { label: "Bitiş tarihi", value: validUntil ? shortDate(validUntil) : "Süresiz" },
                ]}
              />
              <div className={request.fields}>
                <InlineForm action={approveRightsAction.bind(null, id)} submit={submit} tone="primary">
                  <NoteField label={note} {...reviewNote} />
                  <Confirmation>{confirm}</Confirmation>
                </InlineForm>
              </div>
              <Reject label={reject} note={rejectNote} action={rejectRightsAction.bind(null, id)} />
            </>
          );
        }}
      </RecordList>
    </Panel>
  );
}

function CurrentSellers({ assignments }: Pick<Sellers, "assignments">) {
  const { title, empty, platform, note, confirm, submit } = page.current;
  return (
    <Panel title={title} count={assignments.length}>
      <RecordList rows={assignments} empty={empty}>
        {({ id, mode, work, legalParty, authorization, approvedAt }) => (
          <>
            <strong>
              <Link href={`/kitap/${work.slug}`}>{work.title}</Link> · {legalParty.legalName}
            </strong>
            <small>
              Onay: {approvedAt ? shortDateTime(approvedAt) : "—"} · Bitiş:{" "}
              {authorization?.validUntil ? shortDate(authorization.validUntil) : "Süresiz"}
            </small>
            {mode === "platform_direct" ? <Notice text={platform} tone="wait" /> : null}
            <details className={styles.details}>
              <summary>{submit}</summary>
              <div className={request.fields}>
                <InlineForm action={revokeSellerAction.bind(null, id)} submit={submit} tone="danger">
                  <NoteField label={note} {...reviewNote} />
                  <Confirmation>{confirm}</Confirmation>
                </InlineForm>
              </div>
            </details>
          </>
        )}
      </RecordList>
    </Panel>
  );
}

export default async function SellersPage() {
  await requireAdmin(salesPaths.sellers);
  const sellers = await getSellers();
  const { metrics } = page;

  return (
    <>
      <PageHeading {...page} />
      <Metrics
        items={[
          { label: metrics.parties, value: sellers.verifiedCount },
          { label: metrics.rights, value: sellers.pendingRights.length },
          { label: metrics.current, value: sellers.assignments.length },
        ]}
      />
      <Notice text={page.notice} />
      <Panel title={page.waiting.title} count={sellers.waiting.length}>
        {sellers.waiting.length > 0 ? <p className={styles.text}>{page.waiting.text}</p> : null}
        <RecordList rows={sellers.waiting} empty={page.waiting.empty}>
          {({ id, title, author }) => (
            <>
              <strong>
                <Link href={`${adminPaths.works}/${id}`}>{title}</Link>
              </strong>
              <small>{author}</small>
            </>
          )}
        </RecordList>
      </Panel>
      <DraftStep {...sellers} />
      <IdentityStep {...sellers} />
      <RightsStep {...sellers} />
      <ApprovalStep {...sellers} />
      <CurrentSellers {...sellers} />
    </>
  );
}
