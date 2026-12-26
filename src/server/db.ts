import "server-only";

import { PrismaMariaDb } from "@prisma/adapter-mariadb";

import { Prisma, PrismaClient } from "@/generated/prisma/client";
import { databaseAddress } from "@/server/database-address";

export type Transaction = Prisma.TransactionClient;

function connect() {
  const address = databaseAddress();
  if (!address) throw new Error("Veritabanı adresi tanımlı değil; .env dosyasında DATABASE_URL satırını kontrol et.");

  return new PrismaClient({
    adapter: new PrismaMariaDb({
      ...address,
      // Hostinger'ın paylaşımlı bağlantı kotası için uygulama başına tek bağlantı.
      connectionLimit: 1,
      // Tablolar bu sıralamayla kurulu; bağlantı başka bir sıralamada kalırsa metin aramaları hata verir (1267).
      collation: "UTF8MB4_UNICODE_CI",
      // Yeni MariaDB sürümleri (Hostinger'da 12.3) sorgu değerlerine kendi varsayılan sıralamasını verebilir;
      // bu yüzden sıralama bağlantı kurulunca yeniden söylenir. 11.5'ten eski sürümler yorumu atlar.
      initSql:
        "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci /*M!110500 , SESSION character_set_collations = 'utf8mb4=utf8mb4_unicode_ci' */",
    }),
  });
}

const shared = globalThis as unknown as { database?: PrismaClient };

/** Bağlantı ilk kullanımda kurulur; böylece açık sayfalar veritabanı olmadan da derlenir ve çalışır. */
export function db(): PrismaClient {
  shared.database ??= connect();
  return shared.database;
}

/** Aynı kayıttan ikinci kez açılmak istendi. */
export const isDuplicate = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
