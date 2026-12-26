import "server-only";

/** `SMTP_PASSWORD_B64`, özel karakterleri sunucu ayarında bozulan şifreler içindir ve önceliklidir. */
function readPassword() {
  const encoded = process.env.SMTP_PASSWORD_B64?.trim();
  return encoded ? Buffer.from(encoded, "base64").toString("utf8") : process.env.SMTP_PASSWORD;
}

export const mailServer = () => ({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 465),
  secure: process.env.SMTP_SECURE !== "false",
  auth: { user: process.env.SMTP_USER, pass: readPassword() },
});

export function hasMailServer() {
  const { host, auth } = mailServer();
  return Boolean(host && auth.user && auth.pass);
}
