import { existsSync } from "node:fs";

import { PrismaMariaDb } from "@prisma/adapter-mariadb";

import { PrismaClient, type Prisma } from "../../src/generated/prisma/client";

/** `npm run db:ornek` ile kurulan örnek eserlerin yazarı. */
export const sampleAuthor = "ornek-yazar@ilkoku.invalid";

const letters = { user: "U", work: "W", publisher: "P" } as const;

/** Herkese açık kayıt numarası; uygulamadaki sırayla aynı sayaçtan verilir. */
export async function nextPublicId(tx: Prisma.TransactionClient, type: keyof typeof letters) {
  const year = new Date().getUTCFullYear();
  const { lastNumber } = await tx.identitySequence.upsert({
    where: { type_year: { type, year } },
    create: { type, year, lastNumber: 1 },
    update: { lastNumber: { increment: 1 } },
  });
  return `IKO-${letters[type]}-${year}-${String(lastNumber).padStart(6, "0")}`;
}

/** Komutu deneme veritabanında çalıştırır; `.env` canlı veritabanını gösteriyorsa durur. */
export async function runOnTestDatabase(run: (prisma: PrismaClient, database: string) => Promise<void>) {
  if (existsSync(".env")) process.loadEnvFile(".env");

  try {
    const url = new URL(process.env.DATABASE_URL ?? "");
    const database = url.pathname.slice(1);
    if (database === "u598875772_ilkoku" || (url.hostname !== "127.0.0.1" && !database.endsWith("_deneme"))) {
      throw new Error(`Bu komut yalnız deneme veritabanında çalışır; .env şu an "${database}" adresini gösteriyor.`);
    }

    const prisma = new PrismaClient({
      adapter: new PrismaMariaDb({
        host: url.hostname,
        port: Number(url.port || 3306),
        user: decodeURIComponent(url.username),
        password: decodeURIComponent(url.password),
        database,
        connectionLimit: 1,
      }),
    });
    try {
      await run(prisma, database);
    } finally {
      await prisma.$disconnect();
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
