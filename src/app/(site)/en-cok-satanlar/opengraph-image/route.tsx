import { ImageResponse } from "next/og";

import { yearOf } from "@/lib/book-index";
import { getTurkeyRanking } from "@/server/book-index/read";

/* Listeler gün içinde değişir; derleme sırasında veritabanına ihtiyaç duyulmaz. */
export const dynamic = "force-dynamic";

const column = { display: "flex", flexDirection: "column" } as const;

/** Kitap Endeksi bağlantıları paylaşıldığında görünen görsel. */
export async function GET() {
  const year = yearOf(await getTurkeyRanking());

  return new ImageResponse(
    (
      <div
        style={{
          ...column,
          width: "100%",
          height: "100%",
          justifyContent: "space-between",
          padding: "72px 82px",
          color: "white",
          background: "linear-gradient(135deg, #0f0e2d 0%, #28205e 56%, #6847e8 100%)",
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 800 }}>İlkOku Kitap Endeksi</div>
        <div style={{ ...column, gap: 20 }}>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.05 }}>{`En Çok Satan Kitaplar ${year}`}</div>
          <div style={{ fontSize: 34, lineHeight: 1.2 }}>
            Türkiye’deki çok satan listelerini satış sitelerine göre karşılaştır
          </div>
          <div style={{ fontSize: 24, opacity: 0.82 }}>
            Site sıraları değiştirilmez · aynı kitap aynı sıradaysa site adları birleşir
          </div>
        </div>
        <div style={{ fontSize: 22, opacity: 0.72 }}>ilkoku.com/en-cok-satanlar</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
