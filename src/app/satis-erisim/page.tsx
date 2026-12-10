import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { AppShell } from "@/components/layout/AppShell";
import { getCurrentProfile } from "@/features/auth/profile";
import { getAuthorCommerceWorks } from "@/features/commerce/repository";
import { hasOperationalPaymentProvider } from "@/features/commerce/payment-providers";
import { isCommerceCheckoutEnabled } from "@/features/commerce/runtime";
import { quoteCommercePrice } from "@/features/commerce/price-quote";
import styles from "@/features/commerce/commerce.module.css";

export const metadata: Metadata = {
  title: "Satış & Erişim | İlkOku",
  description: "Eser erişimlerini ve satış modelini yönet.",
};

export const dynamic = "force-dynamic";

function formatMinorUnits(value: bigint, currency: string) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency,
  }).format(Number(value) / 100);
}

function formatSaleStatus(status: "draft" | "ready" | "active" | "paused") {
  if (status === "ready") return "Hazır";
  if (status === "active") return "Aktif";
  if (status === "paused") return "Duraklatıldı";
  return "Taslak";
}

export default async function WriterCommercePage() {
  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/giris?sonraki=/satis-erisim");
  }

  if (profile.role !== "writer") {
    redirect("/erisim-reddedildi?kaynak=writer");
  }

  const [works, checkoutEnabled] = await Promise.all([
    getAuthorCommerceWorks(profile.id),
    Promise.resolve(isCommerceCheckoutEnabled()),
  ]);
  const paymentProviderReady = hasOperationalPaymentProvider();
  const paymentPathReady = checkoutEnabled && paymentProviderReady;

  return (
    <AppShell profile={profile}>
      <div className={`${styles.page} ${styles.writerCommercePage}`}>
        <header className={`${styles.hero} ${styles.writerIndexHero}`}>
          <div>
            <span className={styles.eyebrow}>1. adım · Eser seç</span>
            <h1>Satış & Erişim</h1>
            <p>
              Önce eserini seç. Bölüm erişimlerini planla, ardından eserin
              ücretsiz veya ücretli modelini hazırla.
            </p>
          </div>
          <div className={styles.heroActions}>
            <span className={styles.badge}>
              {paymentPathReady ? "Satış aktif" : "Satış hazırlık modu"}
            </span>
            <Link className={styles.quietAction} href="/satis-erisim/kuponlar">
              Kuponları yönet
            </Link>
            <Link className={styles.quietAction} href="/satis-erisim/kazanc-hesaplama">
              Kazanç hesaplaması
            </Link>
            <Link className={styles.quietAction} href="/satis-erisim/odemelerim">
              Ödemelerim
            </Link>
            <Link className={styles.quietAction} href="/satis-erisim/odeme-vergi-bilgileri">
              Fatura ve vergi bilgilerim
            </Link>
          </div>
        </header>

        <section className={styles.panel} aria-label="Yazar 0 TL satış ekranı" data-commerce-zero-screen="writer">
          <span className={styles.eyebrow}>Yazar · 0 TL çalışma modeli</span>
          <h2>Satış ekranların hazır</h2>
          <p>Mevcut tutar 0 TL olsa da eser satış modeli, bölüm erişimi,
            fatura beyanı ve komisyon oranı ekranları kullanılabilir.
            Eserin sahibi yazardır; İlkOku yayına destek veren aracı platformdur.</p>
          <div className={styles.summaryGrid}>
            <div><span>0 TL işlem tutarı</span><strong>{formatMinorUnits(BigInt(0), "TRY")}</strong></div>
            <div><span>Genel komisyon oranı</span><strong>%15 (varsa özel oran)</strong></div>
            <div><span>Faturasız yazar için koşullu aracılık</span><strong>%5</strong></div>
            <div><span>Gerçek tahsilat</span><strong>Kapalı</strong></div>
          </div>
          <p>Bu bölüm bilgilendirme amaçlıdır; yazar adına satış, komisyon
            tahakkuku, stopaj, fatura veya ödeme kaydı oluşturmaz.</p>
          <div className={styles.heroActions}>
            <Link className={styles.secondaryAction} href="/satis-erisim/odeme-vergi-bilgileri">Fatura durumum</Link>
            <Link className={styles.quietAction} href="/satis-erisim/kazanc-hesaplama">Kazanç hesaplaması</Link>
          </div>
        </section>

        {!paymentPathReady ? (
          <div className={styles.notice}>
            Ücretli eser ayarlarını şimdiden hazırlayabilirsin. İlk kez satışa
            açılacak bir eser, ödeme altyapısı aktif edilene kadar okurların
            mevcut erişimini değiştirmez.
          </div>
        ) : null}

        {works.length === 0 ? (
          <div className={styles.empty}>
            Satış ve erişim planı oluşturmak için önce bir eser oluşturmalısın.
          </div>
        ) : (
          <section className={styles.grid} aria-label="Eserler">
            {works.map((work) => {
              const configuration = work.saleConfiguration;
              const previewQuote = configuration?.saleModel === "paid" && configuration.priceAmount !== null
                ? quoteCommercePrice({
                    configuredPriceAmount: configuration.priceAmount,
                    taxTreatment: configuration.priceTaxTreatment,
                  })
                : null;
              const modelLabel =
                configuration?.saleModel === "paid"
                  ? configuration.priceAmount === BigInt(0)
                    ? "Ücretli · 0 TL"
                    : `Ücretli · ${formatMinorUnits(
                        previewQuote?.pricing.originalAmount ?? configuration.priceAmount ?? BigInt(0),
                        configuration.currency,
                      )}${configuration.priceTaxTreatment === "net_plus_vat" ? " (KDV dâhil)" : " (eski fiyat kaydı)"}`
                  : configuration?.saleModel === "free"
                    ? "Ücretsiz"
                    : "Ayarlanmadı";

              return (
                <article className={`${styles.card} ${styles.writerWorkCard}`} key={work.id}>
                  <div>
                    <span className={styles.eyebrow}>Eser</span>
                    <h2>{work.title}</h2>
                  </div>

                  <div className={styles.cardMeta}>
                    <span>{work._count.chapters} bölüm</span>
                    <span>•</span>
                    <span>{modelLabel}</span>
                    {configuration ? (
                      <>
                        <span>•</span>
                        <span>
                          {work.status === "published"
                            ? formatSaleStatus(configuration.status)
                            : "Eser yayımlanınca satışa açılabilir"}
                        </span>
                      </>
                    ) : null}
                  </div>

                  <Link className={styles.action} href={`/satis-erisim/${work.id}`}>
                    Erişimi planla
                  </Link>
                  {configuration?.saleModel === "paid" ? (
                    <Link className={styles.quietAction}
                      href={`/satis-erisim/kazanc-hesaplama?eser=${encodeURIComponent(work.id)}`}>
                      Bu eserin komisyon ve kazanç hesabı
                    </Link>
                  ) : null}
                  {work.status === "published" && work.visibility === "public" ? (
                    <Link className={styles.quietAction} href={`/kitap/${work.slug}`}>Okur eser sayfasını gör</Link>
                  ) : null}
                </article>
              );
            })}
          </section>
        )}
      </div>
    </AppShell>
  );
}
