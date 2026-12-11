"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const segmentLabels: Record<string, string> = {
  yazar: "Yazar Paneli",
  eserler: "Eserler",
  yeni: "Yeni",
  profil: "Profil",
  ayarlar: "Ayarlar",
  bildirimler: "Bildirimler",
  yorumlarim: "Yorumlarım",
  okuyucu: "Okuyucu",
  editor: "Editör",
  kesfet: "Keşfet",
  "yazar-kesfet": "Yazar Keşfet",
  favoriler: "Favorilerim",
  seckiler: "Editör Seçkilerim",
  "satis-erisim": "Satış & Erişim",
  incelemeler: "İncelemelerim",
  onerilenler: "Bana Önerilenler",
  eserlerim: "Eserlerim",
  "yazmaya-devam": "Yazmaya Devam",
  gelirler: "Gelirler",
  "geri-bildirimler": "Geri Bildirimler",
  yayinevleri: "Yayınevleri",
  sozlesmelerim: "Sözleşmelerim",
  "sayfa-renkleri": "Sayfa Renkleri",
  hesabim: "Hesabım",
  odemelerim: "Ödemelerim",
  kuponlar: "Kuponlar",
  "kazanc-hesaplama": "Kazanç Hesaplama",
  "odeme-vergi-bilgileri": "Ödeme ve Vergi Bilgileri",
  "satici-yetkileri": "Satıcı Yetkileri",
  pasaport: "Eser Pasaportu",
  yayinevi: "Yayınevi",
  "editor-talepleri": "Editör Talepleri",
  "yayinevi-talepleri": "Yayınevi Talepleri",
  uyeler: "Üyeler",
  yetkilerim: "Yetkilerim",
  dosyalar: "Dosyalar",
  davet: "Davet",
  basvurular: "Başvurular",
  begenilerim: "Beğenilerim",
  favorilerim: "Favorilerim",
  paylasilanlar: "Paylaşılanlar",
  "takip-ettiklerim": "Takip Ettiklerim",
  talepler: "Talepler",
  satinal: "Satın Al",
  "satin-aldiklarim": "Satın Aldıklarım",
  kutuphanem: "Kütüphanem",
  "okumaya-devam": "Okumaya Devam",
  "tamamlanan-eserler": "Tamamlanan Eserler",
  profilim: "Profilim",
  sozlesme: "Sözleşme",
  sozlesmeler: "Sözleşmeler",
  kitap: "Kitap",
  oku: "Oku",
  kapak: "Kapak",
  duzenle: "Düzenle",
  editorler: "Editörler",
  yazarlar: "Yazarlar",
  okur: "Okur",
  inceleme: "İnceleme",
  siparisler: "Siparişler",
  onizleme: "Önizleme",
  taslaklar: "Taslaklar",
  arsiv: "Arşiv",
  yorumlar: "Yorumlar",
};

/*
 * Ara yolu olan ama kendi sayfası olmayan adresler: kırıntıda bağlantı
 * verilirse 404 açılır. src/app altında page.tsx'i olmayan klasörlerdir.
 */
const pathsWithoutPage = new Set([
  "/editor/eserler",
  "/editor-daveti",
  "/kitap",
  "/kutuphanem",
  "/oku",
  "/satinal",
  "/yasal",
  "/yayinevi/basvurular",
  "/yayinevi/davet",
  "/yayinevi/kesfet",
  "/yorumlarim/disa-aktar",
]);

// Aynı durumdaki dinamik ara yollar (yalnız alt sayfaları var).
const dynamicPathsWithoutPage = [
  /^\/oku\/[^/]+$/u,
  /^\/eserlerim\/[^/]+$/u,
  /^\/editor\/eserler\/[^/]+$/u,
  /^\/yayinevi\/dosyalar\/[^/]+$/u,
  /^\/yayinevi\/kesfet\/eserler\/[^/]+$/u,
];

function hasPage(path: string) {
  return (
    !pathsWithoutPage.has(path) &&
    !dynamicPathsWithoutPage.some((pattern) => pattern.test(path))
  );
}

const UUID_SEGMENT =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
// Eser adreslerindeki benzersiz ek: "test-yolculuk-eseri-24d15006".
const SLUG_ID_SUFFIX = /-[0-9a-f]{8}$/iu;

function formatSegment(segment: string, segmentOverrides: Record<string, string>) {
  if (segmentOverrides[segment]) return segmentOverrides[segment];
  if (segmentLabels[segment]) return segmentLabels[segment];

  const decoded = decodeURIComponent(segment);

  // Ham kimlik başlık gibi gösterilmesin.
  if (UUID_SEGMENT.test(decoded)) return "Ayrıntı";

  return decoded
    .replace(SLUG_ID_SUFFIX, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase("tr"));
}

type BreadcrumbProps = {
  segmentOverrides?: Record<string, string>;
};

export function Breadcrumb({ segmentOverrides = {} }: BreadcrumbProps) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return null;

  return (
    <nav className="breadcrumb" aria-label="Sayfa yolu">
      <ol className="breadcrumb__list">
        <li>
          {!hasPage(`/${segments[0]}`) ? (
            <span className="breadcrumb__link">
              {formatSegment(segments[0], segmentOverrides)}
            </span>
          ) : (
            <Link className="breadcrumb__link" href={`/${segments[0]}`}>
              {formatSegment(segments[0], segmentOverrides)}
            </Link>
          )}
        </li>
        {segments.slice(1).map((segment, index) => {
          const href = `/${segments.slice(0, index + 2).join("/")}`;
          const isCurrent = index === segments.length - 2;

          return (
            <li className="breadcrumb__item" key={href}>
              <span className="breadcrumb__separator" aria-hidden="true">/</span>
              {isCurrent ? (
                <span className="breadcrumb__current" aria-current="page">
                  {formatSegment(segment, segmentOverrides)}
                </span>
              ) : !hasPage(href) ? (
                <span className="breadcrumb__link">
                  {formatSegment(segment, segmentOverrides)}
                </span>
              ) : (
                <Link className="breadcrumb__link" href={href}>
                  {formatSegment(segment, segmentOverrides)}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
