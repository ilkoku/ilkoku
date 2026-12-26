import "server-only";

export type DatabaseAddress = { host: string; port: number; user: string; password: string; database: string };

const defaultPort = 3306;

/**
 * Veritabanının adresi. Sunucuda ayrı ayrı duran `DB_*` ayarları önceliklidir;
 * tamamı yoksa `DATABASE_URL` okunur. İkisi de yoksa site veritabanı olmadan açılır.
 */
export function databaseAddress(): DatabaseAddress | null {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DATABASE_URL } = process.env;
  if (DB_HOST && DB_USER && DB_PASSWORD && DB_NAME) {
    return {
      host: DB_HOST,
      port: Number(DB_PORT || defaultPort),
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
    };
  }
  if (!DATABASE_URL) return null;

  const url = new URL(DATABASE_URL);
  return {
    host: url.hostname,
    port: Number(url.port || defaultPort),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.slice(1),
  };
}

export const hasDatabase = () => databaseAddress() !== null;
