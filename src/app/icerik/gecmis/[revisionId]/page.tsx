import Link from "next/link";
import { notFound } from "next/navigation";
import { restoreCmsRevisionAction } from "@/features/cms/revision-actions";
import { requireCmsManager } from "@/lib/cms-access";
import {
  cmsRevisionLocale,
  cmsRevisionStatusLabel,
  cmsRevisionTypeLabel,
  diffCmsRevisionSnapshots,
  isRestorableCmsRevision,
  isValidCmsRevisionSnapshotJson,
  parseCmsRevisionSnapshot,
} from "@/lib/cms-revisions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ revisionId: string }>;
  searchParams: Promise<{ hata?: string; "geri-yuklendi"?: string; taslak?: string }>;
};

type RevisionRow = {
  id: string;
  pageId: string;
  version: number;
  snapshotJson: string;
  createdAt: Date;
  title: string;
  contentKey: string;
  slug: string;
  currentStatus: "draft" | "published" | "archived";
  actorName: string | null;
  actorEmail: string | null;
};

type PreviousRow = { id: string; version: number; snapshotJson: string };

function formatDate(value: Date) {
  return new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "long", timeStyle: "short" }).format(new Date(value));
}

function message(error?: string, restored?: string, draft?: string) {
  if (restored === "1" && draft === "1") return { tone: "success", text: "Sürüm çalışma taslağına geri yüklendi. Mevcut canlı içerik değişmedi." };
  if (restored === "1") return { tone: "success", text: "Sürüm başarıyla geri yüklendi. Restore işlemi de yeni bir revision olarak kaydedildi." };
  if (error === "geri-yuklenemez") return { tone: "error", text: "Bu revision tam ve geçerli bir içerik snapshot’ı olmadığı için geri yüklenemez." };
  if (error === "dil-pasif") return { tone: "error", text: "Pasif dildeki bir sürüm yayın durumuna geri yüklenemez." };
  if (error === "mevcut-yedek") return { tone: "error", text: "Restore durduruldu: mevcut içerikten geri yüklenebilir tam bir güvenlik yedeği üretilemedi. Mevcut sayfa verisini doğrulamadan restore yapılmaz." };
  return null;
}

export default async function RevisionDetailPage({ params, searchParams }: PageProps) {
  const access = await requireCmsManager("/icerik/gecmis");
  const { revisionId } = await params;
  const query = await searchParams;

  const rows = await prisma.$queryRaw<RevisionRow[]>`
    SELECT r.id, r.pageId, r.version, r.snapshotJson, r.createdAt,
           p.title, p.contentKey, p.slug, p.status AS currentStatus,
           COALESCE(u.displayName, u.fullName) AS actorName,
           u.email AS actorEmail
    FROM ContentRevision r
    INNER JOIN ContentPage p ON p.id = r.pageId
    LEFT JOIN User u ON u.id = r.createdById
    WHERE r.id = ${revisionId}
    LIMIT 1
  `;
  const revision = rows[0];
  if (!revision) notFound();

  const previousRows = await prisma.$queryRaw<PreviousRow[]>`
    SELECT id, version, snapshotJson
    FROM ContentRevision
    WHERE pageId = ${revision.pageId}
      AND version < ${revision.version}
    ORDER BY version DESC
    LIMIT 1
  `;
  const previous = previousRows[0] ?? null;

  const validJson = isValidCmsRevisionSnapshotJson(revision.snapshotJson);
  const previousValid = previous ? isValidCmsRevisionSnapshotJson(previous.snapshotJson) : false;
  const snapshot = parseCmsRevisionSnapshot(revision.snapshotJson);
  const previousSnapshot = previous && previousValid ? parseCmsRevisionSnapshot(previous.snapshotJson) : null;
  const diffs = validJson ? diffCmsRevisionSnapshots(previousSnapshot, snapshot) : [];
  const restorable = validJson && isRestorableCmsRevision(revision.contentKey, snapshot);
  const locale = cmsRevisionLocale(revision.contentKey, snapshot);
  const notice = message(query.hata, query["geri-yuklendi"], query.taslak);
  const metaAction = validJson ? snapshot._meta?.action : undefined;
  const restoresToWorkingDraft = restorable && revision.currentStatus === "published" && snapshot.status === "draft";

  return (
    <section className="content-editor-page revision-detail">
      <div className="content-page-heading revision-detail__heading">
        <div><span>{cmsRevisionTypeLabel(revision.contentKey)} · {locale.toUpperCase()}</span><h1>{validJson ? snapshot.title || revision.title : revision.title}</h1><p>Sürüm v{revision.version} · {formatDate(revision.createdAt)} · {revision.actorName || revision.actorEmail || "Sistem"}</p></div>
        <Link className="content-button content-button--secondary" href="/icerik/gecmis">← Tüm sürümler</Link>
      </div>

      {notice ? <div className={`revision-notice is-${notice.tone}`}>{notice.text}</div> : null}
      {!validJson ? <div className="revision-notice is-error"><strong>Revision snapshot JSON bozuk.</strong><p>Ham kayıt korunuyor ancak içerik alanları güvenilir biçimde okunamadığı için karşılaştırma ve restore kilitli.</p></div> : null}
      {previous && !previousValid ? <div className="revision-notice is-info">Önceki v{previous.version} snapshot’ı parse edilemediği için karşılaştırmada güvenilir “önceki” veri olarak kullanılmadı.</div> : null}

      <div className="content-metric-grid revision-detail__metrics">
        <article className="content-metric-card"><span>Sürüm</span><strong>v{revision.version}</strong><small>{previous ? `önceki v${previous.version}` : "ilk kayıt"}</small></article>
        <article className="content-metric-card"><span>Snapshot</span><strong>{validJson ? cmsRevisionStatusLabel(snapshot.status) : "BOZUK"}</strong><small>{validJson ? "snapshot durumu" : "parse edilemiyor"}</small></article>
        <article className="content-metric-card"><span>Şu an</span><strong>{cmsRevisionStatusLabel(revision.currentStatus)}</strong><small>mevcut içerik</small></article>
        <article className="content-metric-card"><span>Restore</span><strong>{restorable ? "Hazır" : "Kapalı"}</strong><small>{restoresToWorkingDraft ? "çalışma taslağına" : restorable ? "tam snapshot" : validJson ? "durum/eksik kayıt" : "bozuk snapshot"}</small></article>
      </div>

      {metaAction ? <div className="revision-notice is-info">{metaAction === "restore" ? `Bu revision, v${snapshot._meta?.restoredFromVersion ?? "?"} sürümünden canlı geri yükleme sonucu oluştu.` : metaAction === "restore-to-working-draft" ? `Bu revision, v${snapshot._meta?.restoredFromVersion ?? "?"} sürümünün çalışma taslağına geri yüklenmesi sonucu oluştu.` : "Bu revision geri yükleme öncesi otomatik güvenlik yedeğidir."}</div> : null}

      <div className="content-panel revision-compare-panel">
        <div className="content-dashboard-section-title"><div><span>Karşılaştırma</span><h2>{previous && previousValid ? `v${previous.version} → v${revision.version}` : `v${revision.version} içeriği`}</h2></div><small>{diffs.length} değişen alan</small></div>
        {!validJson ? <div className="content-empty"><strong>Karşılaştırma kapalı.</strong><p>Snapshot parse edilemediği için alan farkı üretmek güvenilir değildir.</p></div> : diffs.length === 0 ? <div className="content-empty"><strong>Alan farkı bulunamadı.</strong><p>Bu kayıt durum/işlem metadatası nedeniyle oluşmuş olabilir.</p></div> : (
          <div className="revision-diff-list">{diffs.map((diff) => <article className={`revision-diff ${diff.key === "body" ? "is-body" : ""}`} key={diff.key}><h3>{diff.label}</h3><div className="revision-diff__columns"><div><span>Önceki</span><pre>{diff.before}</pre></div><div><span>Bu sürüm</span><pre>{diff.after}</pre></div></div></article>)}</div>
        )}
      </div>

      <div className="content-panel revision-restore-panel">
        <div><span className="content-eyebrow">Geri yükleme</span><h2>{restoresToWorkingDraft ? "Bu sürümü çalışma taslağına geri al" : "Bu sürümü yeniden kullan"}</h2><p>{restoresToWorkingDraft ? "Seçilen taslak sürüm CMS çalışma taslağına alınır; mevcut canlı sayfa aynen yayında kalır. Daha sonra önizleyip ayrıca yayınlayabilirsiniz." : "Restore işleminden önce mevcut içerikten geri yüklenebilir tam snapshot yedeği zorunludur. Ardından seçilen sürüm uygulanır ve işlem yeni bir revision olarak kaydedilir."}</p></div>
        {restorable && access.canPublish ? <form action={restoreCmsRevisionAction}><input type="hidden" name="revisionId" value={revision.id} /><button className="content-button" type="submit">{restoresToWorkingDraft ? `v${revision.version} sürümünü taslağa al` : `v${revision.version} sürümünü geri yükle`}</button></form> : <div className="revision-restore-disabled"><strong>{restorable ? "Yayın yetkisi gerekli" : "Bu sürüm geri yüklenemez"}</strong><small>{restorable ? "Restore işlemi çalışma veya canlı içerik durumunu değiştirebildiği için yalnız yayın yetkisi olan kullanıcıya açıktır." : validJson ? "Tam başlık + içerik snapshot’ı olmayan durum kayıtları yalnız inceleme içindir." : "Bozuk snapshot üzerinde restore yapılmaz."}</small></div>}
      </div>
    </section>
  );
}
