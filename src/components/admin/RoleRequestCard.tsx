import { publisherApplication, requestStatus, roleNames } from "@/content/account";
import { decisionForms, rolesPage as page } from "@/content/admin/applications";
import { applicationStatus, requestTone } from "@/content/admin/labels";
import { adminPaths } from "@/content/admin/navigation";
import { shortDate, shortDateTime } from "@/lib/format";
import { readJsonList } from "@/lib/json-list";
import { requestState } from "@/lib/role-request";
import { approveRequestAction, rejectRequestAction, requestCorrectionAction } from "@/server/admin/actions";
import type { RoleRequestRecord } from "@/server/admin/role-requests";
import { authorName } from "@/server/reader/visible";

import styles from "./admin.module.css";
import { Person } from "./DataTable";
import { Confirmation, NoteField, Outside } from "./fields";
import { InlineForm } from "./InlineForm";
import { Badge, Facts } from "./Panel";
import { RecordList } from "./RecordList";
import request from "./request.module.css";
import { RequestSummary, usernameOf } from "./UserLists";

type Application = NonNullable<RoleRequestRecord["publisherApplication"]>;

const companyTypes: Record<string, string> = publisherApplication.companyTypes;

function CompanyFacts({ application }: { application: Application }) {
  const documents = readJsonList(application.verificationDocumentUrls);
  const { publisherName, legalCompanyName, companyType, authorizedPersonFirstName, authorizedPersonLastName } = application;

  return (
    <Facts
      items={[
        { label: "Yayınevi adı", value: publisherName },
        { label: "Doğrulama durumu", value: applicationStatus[application.verificationStatus].label },
        { label: "Resmî unvan", value: legalCompanyName },
        { label: "Şirket türü", value: companyTypes[companyType] ?? companyType },
        { label: "Kuruluş yılı", value: application.establishmentYear },
        {
          label: "Vergi dairesi / numarası",
          value: [application.taxOffice, application.taxNumber].filter(Boolean).join(" / "),
        },
        { label: "MERSİS / ticaret sicil", value: application.mersisOrRegistryNumber },
        { label: "İl / ilçe", value: [application.city, application.district].filter(Boolean).join(" / ") },
        { label: "Adres", value: application.address },
        { label: "Kurumsal telefon", value: application.corporatePhone },
        { label: "Kurumsal e-posta", value: application.corporateEmail },
        { label: "Web sitesi", value: application.websiteUrl ? <Outside url={application.websiteUrl} /> : null },
        { label: "Logo", value: application.logoUrl ? <Outside url={application.logoUrl} /> : null },
        { label: "Yetkili kişi", value: [authorizedPersonFirstName, authorizedPersonLastName].filter(Boolean).join(" ") },
        { label: "Yetkilinin görevi", value: application.authorizedPersonTitle },
        { label: "Yetkilinin telefonu", value: application.authorizedPersonPhone },
        { label: "Yetkilinin e-postası", value: application.authorizedPersonEmail },
        { label: "Eser başvurusu", value: application.acceptsSubmissions ? "Kabul ediyor" : "Kapalı" },
        { label: "Yayın kategorileri", value: readJsonList(application.publicationCategories).join(", ") },
        { label: "Tanıtım yazısı", value: application.description },
        {
          label: "Doğrulama belgeleri",
          value:
            documents.length > 0 ? (
              <ul>
                {documents.map((url) => (
                  <li key={url}>
                    <Outside url={url} />
                  </li>
                ))}
              </ul>
            ) : null,
        },
        { label: "Son düzeltme isteği", value: application.correctionNote },
      ]}
    />
  );
}

const requiredNote = { minLength: 5, maxLength: 2000, required: true };

type Publishers = { id: string; companyName: string }[];

const PublisherChoice = ({ name, publishers }: { name: string; publishers: Publishers }) => (
  <label>
    {decisionForms.approve.publisher.label}
    <select name="publisher">
      <option value="">{decisionForms.approve.publisher.create(name)}</option>
      <optgroup label={decisionForms.approve.publisher.existing}>
        {publishers.map(({ id, companyName }) => (
          <option key={id} value={id}>
            {companyName}
          </option>
        ))}
      </optgroup>
    </select>
    <small>{decisionForms.approve.publisher.hint}</small>
  </label>
);

type CardProps = { record: RoleRequestRecord; publishers: Publishers };

function Decisions({ record: { id, requestedRole, publisherApplication: application }, publishers }: CardProps) {
  const { approve, correct, reject } = decisionForms;
  const isPublisher = requestedRole === "publisher";
  const isReady = !isPublisher || application?.verificationStatus === "submitted";
  if (!isPublisher && requestedRole !== "editor" && requestedRole !== "writer") {
    return <p className={styles.notice}>{page.unsupported}</p>;
  }

  return (
    <div className={request.decisions}>
      {isReady ? (
        <section>
          <h3>{approve.title}</h3>
          <InlineForm action={approveRequestAction.bind(null, id)} submit={approve.submit} tone="primary">
            {isPublisher && application ? (
              <PublisherChoice name={application.publisherName} publishers={publishers} />
            ) : null}
            <NoteField {...approve.note} maxLength={2000} />
            <Confirmation>{approve.confirm}</Confirmation>
          </InlineForm>
        </section>
      ) : (
        <p className={styles.notice} data-tone="wait">
          {approve.publisher.incomplete}
        </p>
      )}
      {isPublisher ? (
        <section>
          <h3>{correct.title}</h3>
          <InlineForm action={requestCorrectionAction.bind(null, id)} submit={correct.submit}>
            <NoteField {...correct.note} {...requiredNote} />
            <Confirmation>{correct.confirm}</Confirmation>
          </InlineForm>
        </section>
      ) : null}
      <section>
        <h3>{reject.title}</h3>
        <InlineForm action={rejectRequestAction.bind(null, id)} submit={reject.submit} tone="danger">
          <NoteField {...reject.note} {...requiredNote} />
          <Confirmation>{reject.confirm}</Confirmation>
        </InlineForm>
      </section>
    </div>
  );
}

/** Bir rol başvurusu: başvuran, başvurunun ayrıntıları ve bekliyorsa karar formları. */
export function RoleRequestCard({ record, publishers }: CardProps) {
  const { id, user, requestedRole, status, createdAt, reviewedAt, reviewedBy, reviewNote, publisherApplication } = record;
  const state = requestState(record);
  const submittedAt = publisherApplication?.submittedAt;
  const isResubmitted = state === "pending" && reviewedAt !== null && submittedAt != null && submittedAt > reviewedAt;
  const history = user.roleRequests.filter((previous) => previous.id !== id);

  return (
    <article className={request.card}>
      <header className={styles.row}>
        <Person
          name={authorName(user)}
          email={user.email}
          note={user.publicId}
          href={`${adminPaths.users}/${user.publicId}`}
        />
        <Badge tone="calm">{roleNames[requestedRole]}</Badge>
        <Badge tone={requestTone[state]}>{requestStatus[state]}</Badge>
        {isResubmitted ? <Badge tone="good">{page.resubmitted}</Badge> : null}
        <time dateTime={createdAt.toISOString()}>{shortDateTime(createdAt)}</time>
      </header>
      <Facts
        items={[
          { label: "Mevcut rol", value: roleNames[user.role] },
          { label: "İstenen rol", value: roleNames[requestedRole] },
          ...(requestedRole === "editor"
            ? [
                { label: "Uzmanlık türleri", value: readJsonList(user.profile?.writingGenres).join(", ") || "Seçilmemiş" },
                { label: "Kısa tanıtım", value: user.bio },
              ]
            : []),
          { label: "Değerlendirme", value: reviewedAt ? shortDateTime(reviewedAt) : null },
          { label: "Değerlendiren", value: reviewedBy?.fullName },
        ]}
      />
      <details className={styles.details} data-boxed>
        <summary>{page.details}</summary>
        <div className={request.body}>
          <Facts
            items={[
              { label: "Kullanıcı adı", value: usernameOf(user.username) },
              { label: "Üyelik tarihi", value: shortDate(user.createdAt) },
              { label: "Yönetici notu", value: reviewNote },
              ...(requestedRole === "editor" ? [] : [{ label: "Kısa tanıtım", value: user.bio }]),
            ]}
          />
          {publisherApplication ? <CompanyFacts application={publisherApplication} /> : null}
          <h3>{page.history.title}</h3>
          <RecordList rows={history} empty={page.history.empty}>
            {(previous) => (
              <RequestSummary
                request={previous}
                note={`${shortDateTime(previous.createdAt)}${previous.reviewNote ? "" : ` · ${page.history.noNote}`}`}
              />
            )}
          </RecordList>
        </div>
      </details>
      {requestedRole === "publisher" && !publisherApplication ? (
        <p className={styles.notice} data-tone="wait">
          {page.company.missing}
        </p>
      ) : null}
      {status === "pending" ? <Decisions record={record} publishers={publishers} /> : null}
    </article>
  );
}
