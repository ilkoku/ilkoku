import { existsSync } from "node:fs";

import { defineConfig } from "prisma/config";

if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Adres yalnız `npm run db:kur` için gerekir; tür dosyalarını üretmek veritabanı istemez.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
