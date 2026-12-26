import { runOnTestDatabase } from "./deneme";

/*
 * Deneme veritabanındaki bir hesabı yönetici yapar: npm run db:yonetici -- uye@ornek.com
 * Yönetici rolü sitede hiçbir ekrandan verilmez; ilk yönetici bu komutla açılır.
 */
const email = process.argv[2]?.trim().toLowerCase();

void runOnTestDatabase(async (prisma) => {
  if (!email) throw new Error("Üyenin e-postasını yaz: npm run db:yonetici -- uye@ornek.com");

  const { count } = await prisma.user.updateMany({
    where: { email, status: "active", deletedAt: null },
    data: { role: "admin" },
  });
  if (count === 0) throw new Error(`${email} adresiyle açılmış etkin bir hesap yok. Önce sitede üye ol.`);
  console.log(`${email} artık yönetici. Siteye giriş yapınca Yönetim Merkezi açılır.`);
});
