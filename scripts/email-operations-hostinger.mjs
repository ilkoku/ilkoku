/**
 * Hostinger'ın saatlik işi: gitmeyen e-postaları denetleyen adresi çağırır, kendisi e-posta göndermez.
 * hPanel'deki komut bu dosyanın adını ve sunucunun ayar dosyasını gösterir; dosya taşınırsa komut da değişmeli.
 */
const secret = (process.env.EMAIL_OPERATIONS_SECRET || process.env.WRITER_DAILY_SUMMARY_SECRET || "").trim();

try {
  if (!secret) throw new Error("Zamanlayıcının anahtarı tanımlı değil.");

  const response = await fetch("https://ilkoku.com/api/internal/email-operations", {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}`, "X-IlkOku-Scheduler": "hostinger" },
    redirect: "error",
    signal: AbortSignal.timeout(240_000),
  });
  if (!response.ok) throw new Error(`Denetim yanıtı: ${response.status}`);
  console.log(await response.text());
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
