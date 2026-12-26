import { createHash, randomBytes } from "node:crypto";

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/** Oturum, doğrulama ve şifre bağlantılarının anahtarı. Veritabanında yalnız özeti durur. */
export function createToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: sha256(token) };
}
