import { readdirSync, readFileSync } from "node:fs";

import sharp from "sharp";

import type { PrismaClient } from "../../src/generated/prisma/client";
import type { GuideContent, GuideImage } from "../../src/lib/writing-school";

const guidesFolder = "src/content/writing-school/guides";

const imagesOf = ({ image, sections }: GuideContent) => [
  image,
  ...sections.map((section) => "image" in section && section.image),
];

/** Rehberlerin kullandığı görseller, her biri bir kez. */
function guideImages(): GuideImage[] {
  const guides: GuideContent[] = readdirSync(guidesFolder).map((file) =>
    JSON.parse(readFileSync(`${guidesFolder}/${file}`, "utf8")),
  );
  const images = guides.flatMap(imagesOf).filter((image) => typeof image === "object");
  return [...new Map(images.map((image) => [image.id, image])).values()];
}

/** Görselleri ilkoku.com'dan aynı numarayla medya kitaplığına kopyalar; önce kopyalananlara dokunmaz. */
export async function copyGuideImages(prisma: PrismaClient) {
  const images = guideImages();
  const stored = await prisma.siteContent.findMany({
    where: { namespace: "media_blob", contentKey: { in: images.map(({ id }) => `blob_${id}`) } },
    select: { contentKey: true },
  });
  const missing = images.filter(({ id }) => !stored.some(({ contentKey }) => contentKey === `blob_${id}`));
  if (missing.length === 0) return;
  console.log(`${missing.length} rehber görseli ilkoku.com'dan kopyalanıyor, birkaç dakika sürebilir…`);

  let copied = 0;
  for (const { id, alt } of missing) {
    try {
      const response = await fetch(`https://ilkoku.com/api/media/${id}`);
      if (!response.ok) throw new Error(`sunucu ${response.status} yanıtı verdi`);
      // Asılları 2 MB'lık PNG; WebP aynı ölçüde onda biri kadar yer tutar.
      const bytes = await sharp(await response.arrayBuffer())
        .webp({ quality: 86 })
        .toBuffer();

      const description = { id, filename: `rehber-${id}.webp`, mimeType: "image/webp", sizeBytes: bytes.length };
      const shared = { status: "published", publishedAt: new Date() } as const;
      await prisma.siteContent.createMany({
        data: [
          {
            ...shared,
            namespace: "media",
            contentKey: `asset_${id}`,
            valueJson: JSON.stringify({
              ...description,
              title: alt,
              url: `/api/media/${id}`,
              altText: alt,
              kind: "image",
              usage: "Yazarlık Okulu",
              storage: "database",
              collection: "media",
            }),
          },
          {
            ...shared,
            namespace: "media_blob",
            contentKey: `blob_${id}`,
            valueType: "base64",
            valueJson: JSON.stringify({ ...description, base64: bytes.toString("base64") }),
          },
        ],
      });
      copied += 1;
    } catch (error) {
      console.warn(`${id} kopyalanamadı: ${error instanceof Error ? error.message : error}`);
    }
  }
  console.log(`${copied} rehber görseli kopyalandı.`);
  if (copied < missing.length) console.log("Kalanlar için komutu yeniden çalıştır.");
}
