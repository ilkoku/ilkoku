import { createHash, randomUUID } from "node:crypto";

import type { Prisma } from "../../src/generated/prisma/client";

import { nextPublicId, runOnTestDatabase, sampleAuthor } from "./deneme";
import { sampleWorks, type SampleWork } from "./eserler";
import { copyGuideImages } from "./gorseller";
import { addBookIndex } from "./kitap-endeksi";

const publishedAt = new Date();

const hashOf = (text: string) => createHash("sha256").update(text).digest("hex");

const layoutOf = (content: string) => {
  // Yazar ekranının ölçtüğü sayfa sonlarının yerine, kelimeyi bölmeyen yaklaşık sayfalar.
  const pageEnds: number[] = [];
  let start = 0;
  while (content.length - start > (pageEnds.length === 0 ? 800 : 1100)) {
    const space = content.lastIndexOf(" ", start + (pageEnds.length === 0 ? 800 : 1100));
    start = space + 1;
    pageEnds.push(start);
  }
  pageEnds.push(content.length);

  return {
    version: 1,
    contentLength: content.length,
    pageEnds,
    page: {
      width: 559.37,
      height: 793.7,
      firstBody: { left: 67, top: 188, width: 425, height: 538 },
      continuationBody: { left: 67, top: 84, width: 425, height: 642 },
    },
    typography: { font: "typewriter", fontSize: 14.67, lineHeight: 21.5, letterSpacing: 0 },
  };
};

type Item = { title: string; content: string } & Record<string, unknown>;

/** Yazar "Yayınla" dediğinde denetim kaydına yazılan kitap düzeni. */
function bookOf(work: SampleWork, chapters: { id: string; position: number; title: string; content: string }[]) {
  const items: Item[] = [
    { type: "special", kind: "toc", title: "İçindekiler", content: chapters.map(({ title }) => title).join("\n\n") },
    ...(work.preface ? [{ type: "special", kind: "preface", title: "Önsöz", content: work.preface.join("\n\n") }] : []),
    ...chapters.map(({ id, position, title, content }) => ({
      type: "chapter",
      chapterId: id,
      chapterPosition: position,
      title,
      content,
      formatting: null,
    })),
  ];
  const placed = items.map((item, index) => ({
    ...item,
    subtitle: "",
    structureItemId: randomUUID(),
    position: index + 1,
    layout: layoutOf(item.content),
  }));

  return {
    version: 1,
    workTitle: work.title,
    totalPages: placed.reduce((total, { layout }) => total + layout.pageEnds.length, 0),
    items: placed,
  };
}

async function addWork(tx: Prisma.TransactionClient, authorId: string, work: SampleWork) {
  const { id: workId } = await tx.work.create({
    data: {
      publicId: await nextPublicId(tx, "work"),
      authorId,
      slug: work.slug,
      title: work.title,
      subtitle: work.subtitle,
      description: work.description,
      genre: work.genre,
      contentRating: work.contentRating,
      contentRatingConfirmedAt: publishedAt,
      status: "published",
      visibility: "public",
      publishedAt,
      ...(work.wantsReview
        ? {
            editorReviewStatus: "requested",
            editorReviewRequestedAt: publishedAt,
            editorReviewAssignments: { create: { stage: "first", source: "pool" } },
          }
        : {}),
    },
  });

  const contentHash = hashOf(JSON.stringify([work.title, work.subtitle, work.description, work.genre]));
  await tx.workVersion.create({
    data: { workId, versionNumber: 1, title: work.title, description: work.description, contentHash },
  });
  const { id: stampId } = await tx.ownershipStamp.create({
    data: { workId, authorId, contentHash, stampCode: `ILKOKU-ORNEK-${randomUUID().slice(0, 12).toUpperCase()}` },
  });
  await tx.auditLog.createMany({
    data: [
      { actorId: authorId, action: "work_created", entityType: "Work", entityId: workId },
      { actorId: authorId, action: "ownership_stamp_created", entityType: "OwnershipStamp", entityId: stampId },
    ],
  });

  const published = [];
  for (const [index, { title, paragraphs, draft }] of work.chapters.entries()) {
    const content = paragraphs.join("\n\n");
    const position = index + 1;
    const { id } = await tx.chapter.create({
      data: {
        workId,
        authorId,
        title,
        content,
        position,
        status: draft ? "draft" : "published",
        publishedAt: draft ? null : publishedAt,
      },
    });
    await tx.workVersion.create({
      data: {
        workId,
        chapterId: id,
        versionNumber: position + 1,
        title,
        content,
        contentHash: hashOf(content),
      },
    });
    if (!draft) published.push({ id, position, title, content });
  }

  await tx.auditLog.create({
    data: {
      actorId: authorId,
      action: "work_published",
      entityType: "Work",
      entityId: workId,
      metadata: work.book ? JSON.stringify({ bookPublication: bookOf(work, published) }) : null,
    },
  });
}

void runOnTestDatabase(async (prisma, database) => {
  await prisma.$transaction(
    async (tx) => {
      // Yeniden çalıştırılınca eskisi silinip baştan kurulur; başka hiçbir üyeye dokunulmaz.
      await tx.user.deleteMany({ where: { email: sampleAuthor } });
      const author = await tx.user.create({
        data: {
          publicId: await nextPublicId(tx, "user"),
          email: sampleAuthor,
          passwordHash: "giris-kapali",
          fullName: "Örnek Yazar",
          role: "writer",
          emailVerified: publishedAt,
        },
      });
      for (const work of sampleWorks) await addWork(tx, author.id, work);
    },
    { timeout: 60_000 },
  );
  console.log(`${sampleWorks.length} örnek eser "${database}" veritabanına kuruldu.`);
  if (await addBookIndex(prisma)) console.log("Kitap Endeksi 24 Aralık 2026 listeleriyle dolduruldu.");
  await copyGuideImages(prisma);
});
