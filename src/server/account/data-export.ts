import "server-only";

import { dataExport, emailPreferences, requestStatus, roleNames, type EmailPreference } from "@/content/account";
import { chapterStatus, labelsOf, commentStatus } from "@/content/admin/labels";
import { orderStatus } from "@/content/checkout";
import { contractStatus } from "@/content/contracts";
import { roleLabels } from "@/content/publisher";
import { readingPage } from "@/content/reader";
import { workStatus } from "@/content/writer";
import type { User } from "@/generated/prisma/client";
import { price } from "@/lib/commerce/money";
import type { DataSection } from "@/lib/data-page";
import { tableTime } from "@/lib/format";
import { readJsonList } from "@/lib/json-list";
import { actionLabel, readMetadata } from "@/server/admin/audit-label";
import { db } from "@/server/db";
import { authorName } from "@/server/reader/visible";

import { getEmailPreferences } from "./preferences";

const { sections: titles } = dataExport.file;

const time = (date: Date | null | undefined) => (date ? tableTime(date) : "");
const yesNo = (value: boolean) => (value ? "Evet" : "Hayır");
const work = { select: { title: true } } as const;
const oldest = { createdAt: "asc" } as const;

async function getAccount(user: User): Promise<DataSection> {
  const profile = await db().profile.findUnique({ where: { userId: user.id } });
  return {
    title: titles.account,
    rows: [
      ["Üye numarası", user.publicId],
      ["Ad soyad", user.fullName],
      ["Rumuz", user.username ?? ""],
      ["E-posta", user.email],
      ["E-posta doğrulama", time(user.emailVerified)],
      ["Rol", roleNames[user.role]],
      ["Üyelik tarihi", time(user.createdAt)],
      ["Üyelik sözleşmesi onayı", time(user.termsAcceptedAt)],
      ["Son giriş", time(user.lastLoginAt)],
      ["Doğum yılı", String(profile?.birthYear ?? "")],
      ["Biyografi", user.bio ?? ""],
      ["Profil fotoğrafı", user.avatarUrl ?? ""],
      ["Web sitesi", profile?.website ?? ""],
      ["Instagram", profile?.instagram ?? ""],
      ["LinkedIn", profile?.linkedin ?? ""],
      ["X (Twitter)", profile?.twitter ?? ""],
      ["Şehir", profile?.city ?? ""],
      ["Ülke", profile?.country ?? ""],
      ["Türler", readJsonList(profile?.writingGenres).join(", ")],
    ].filter(([, value]) => value !== ""),
  };
}

async function getPreferences(userId: string): Promise<DataSection> {
  const preferences = await getEmailPreferences(userId);
  const names = Object.keys(emailPreferences) as EmailPreference[];
  return { title: titles.preferences, rows: names.map((name) => [emailPreferences[name].label, preferences[name] ? "Açık" : "Kapalı"]) };
}

async function getRequests(userId: string): Promise<DataSection> {
  const requests = await db().roleRequest.findMany({ where: { userId }, orderBy: oldest });
  return {
    title: titles.requests,
    columns: ["Rol", "Durum", "Başvuru", "Karar", "Yönetici notu"],
    rows: requests.map(({ requestedRole, status, createdAt, reviewedAt, reviewNote }) => [
      roleNames[requestedRole],
      requestStatus[status],
      time(createdAt),
      time(reviewedAt),
      reviewNote ?? "",
    ]),
  };
}

async function getPublishers(userId: string): Promise<DataSection> {
  const seats = await db().publisherMembership.findMany({
    where: { userId },
    orderBy: oldest,
    include: { publisher: { select: { companyName: true } } },
  });
  return {
    title: titles.publishers,
    columns: ["Yayınevi", "Görev", "Etkin", "Başlangıç"],
    rows: seats.map(({ publisher, role, active, createdAt }) => [publisher.companyName, roleLabels[role], yesNo(active), time(createdAt)]),
  };
}

async function getWorks(authorId: string): Promise<DataSection[]> {
  const works = await db().work.findMany({
    where: { authorId },
    orderBy: oldest,
    include: { chapters: { orderBy: { position: "asc" } } },
  });
  return [
    {
      title: titles.works,
      columns: ["Eser", "Kod", "Tür", "Durum", "Bölüm", "Oluşturma", "Yayın", "Tanıtım"],
      rows: works.map((item) => [
        item.title,
        item.publicId,
        item.genre ?? "",
        workStatus[item.status],
        String(item.chapters.length),
        time(item.createdAt),
        time(item.publishedAt),
        item.description ?? "",
      ]),
    },
    {
      title: titles.texts,
      texts: works.flatMap((item) =>
        item.chapters.map(({ title, status, content }) => ({ title: `${item.title} · ${title} (${chapterStatus[status]})`, text: content })),
      ),
    },
  ];
}

const invoiceStatus = { invoicing: "Fatura kesiyor", non_invoicing: "Fatura kesmiyor" };

async function getBilling(authorId: string): Promise<DataSection> {
  const billing = await db().authorBillingProfile.findUnique({ where: { authorId } });
  return {
    title: titles.billing,
    rows: billing
      ? [
          ["Fatura durumu", invoiceStatus[billing.invoiceStatus]],
          ["Fatura adı", billing.billingName ?? ""],
          ["Vergi / T.C. kimlik no", billing.taxIdentifier ?? ""],
          ["Vergi dairesi", billing.taxOffice ?? ""],
          ["Fatura adresi", billing.billingAddress ?? ""],
        ]
      : [],
  };
}

async function getReading(userId: string): Promise<DataSection> {
  const progress = await db().readingProgress.findMany({
    where: { userId },
    orderBy: { lastReadAt: "desc" },
    include: { work, chapter: { select: { title: true } } },
  });
  return {
    title: titles.reading,
    columns: ["Eser", "Son bölüm", "İlerleme", "Başlangıç", "Son okuma", "Tamamlama"],
    rows: progress.map((item) => [
      item.work.title,
      item.chapter.title,
      `%${item.progressPercent}`,
      time(item.startedAt),
      time(item.lastReadAt),
      time(item.completedAt),
    ]),
  };
}

async function getMarks(userId: string): Promise<DataSection> {
  const marks = await db().personalBookAnnotation.findMany({ where: { userId }, orderBy: oldest, include: { work } });
  return {
    title: titles.marks,
    columns: ["Eser", "İşaret", "Seçilen metin", "Not", "Tarih"],
    rows: marks.map((mark) => [
      mark.work.title,
      readingPage.marks.list.kinds[mark.type],
      mark.selectedText ?? "",
      mark.note ?? "",
      time(mark.createdAt),
    ]),
  };
}

async function getFavorites(userId: string): Promise<DataSection> {
  const works = await db().favorite.findMany({ where: { userId }, orderBy: oldest, include: { work } });
  const authors = await db().readerAuthorFavorite.findMany({
    where: { userId },
    orderBy: oldest,
    include: { author: { select: { displayName: true, fullName: true } } },
  });
  return {
    title: titles.favorites,
    columns: ["Tür", "Ad", "Tarih"],
    rows: [
      ...works.map((favorite) => ["Eser", favorite.work.title, time(favorite.createdAt)]),
      ...authors.map(({ author, createdAt }) => ["Yazar", authorName(author), time(createdAt)]),
    ],
  };
}

const commentStates = labelsOf(commentStatus);

async function getComments(userId: string): Promise<DataSection> {
  const comments = await db().comment.findMany({
    where: { userId },
    orderBy: oldest,
    include: { work, chapter: { select: { title: true } } },
  });
  return {
    title: titles.comments,
    columns: ["Eser", "Bölüm", "Tür", "Metin", "Durum", "Tarih"],
    rows: comments.map((comment) => [
      comment.work.title,
      comment.chapter?.title ?? "",
      comment.parentId ? "Yanıt" : "Yorum",
      comment.content,
      commentStates[comment.status],
      time(comment.createdAt),
    ]),
  };
}

async function getOrders(readerId: string): Promise<DataSection> {
  const orders = await db().order.findMany({
    where: { readerId },
    orderBy: oldest,
    include: { work, refunds: { select: { reason: true } } },
  });
  return {
    title: titles.orders,
    columns: ["Sipariş no", "Eser", "Tutar", "Kupon", "Durum", "Sipariş", "Tamamlanma", "İade gerekçesi"],
    rows: orders.map((order) => [
      order.orderNo,
      order.work.title,
      price(order.finalAmount),
      order.couponCodeSnapshot ?? "",
      orderStatus[order.status],
      time(order.createdAt),
      time(order.paidAt),
      order.refunds.flatMap(({ reason }) => reason ?? []).join("\n"),
    ]),
  };
}

async function getContracts(recipientUserId: string): Promise<DataSection> {
  const contracts = await db().userContract.findMany({ where: { recipientUserId, status: { not: "draft" } }, orderBy: oldest });
  return {
    title: titles.contracts,
    columns: ["Sözleşme", "Sürüm", "Durum", "Gönderim", "Yanıt", "Notun"],
    rows: contracts.map((contract) => [
      contract.titleSnapshot,
      String(contract.templateVersion),
      contractStatus[contract.status],
      time(contract.sentAt ?? contract.createdAt),
      time(contract.respondedAt),
      contract.responseNote ?? "",
    ]),
  };
}

async function getReports(editorId: string): Promise<DataSection> {
  const reports = await db().editorFeedback.findMany({ where: { editorId }, orderBy: oldest, include: { work } });
  return {
    title: titles.reports,
    texts: reports.map((report) => ({ title: `${report.work.title} · ${report.title} · ${time(report.createdAt)}`, text: report.content })),
  };
}

async function getNotifications(userId: string): Promise<DataSection> {
  const notifications = await db().notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
  return {
    title: titles.notifications,
    columns: ["Bildirim", "Metin", "Tarih"],
    rows: notifications.map(({ title, message, createdAt }) => [title, message, time(createdAt)]),
  };
}

async function getActivity(actorId: string): Promise<DataSection> {
  const records = await db().auditLog.findMany({
    where: { actorId },
    orderBy: { createdAt: "desc" },
    select: { action: true, metadata: true, ipAddress: true, createdAt: true },
  });
  return {
    title: titles.activity,
    columns: ["İşlem", "IP adresi", "Tarih"],
    rows: records.map(({ action, metadata, ipAddress, createdAt }) => [
      actionLabel(action, readMetadata(metadata)),
      ipAddress ?? "",
      time(createdAt),
    ]),
  };
}

/** Üyenin İlkOku'daki bütün kayıtları. Hiç kaydı olmayan bölüm, hesap bilgileri dışında, yazılmaz. */
export async function getMemberData(user: User): Promise<DataSection[]> {
  const { id } = user;
  // Site tek veritabanı bağlantısıyla çalışır; sırayla okumak başka istekleri bekletmez.
  const sections: DataSection[] = [await getAccount(user), await getPreferences(id)];
  for (const read of [getRequests, getPublishers, getWorks, getBilling, getReading, getMarks, getFavorites, getComments]) {
    sections.push(...[await read(id)].flat());
  }
  for (const read of [getOrders, getContracts, getReports, getNotifications, getActivity]) sections.push(await read(id));
  return sections.filter(({ rows = [], texts = [] }) => rows.length + texts.length > 0);
}
