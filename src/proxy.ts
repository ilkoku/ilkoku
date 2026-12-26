import { NextResponse, type NextRequest } from "next/server";

import { memberCookie, sessionCookie } from "@/lib/account";

/** Giriş yapmamış davetlinin de açabildiği adres; daveti sayfanın kendisi denetler. */
const invitationPath = "/yayinevi/davet/";

/** Önceki sitede açılmış oturumlarda menünün üyeyi tanıdığı çerez yoktur; ilk ziyarette konur. */
function openPage(request: NextRequest) {
  const response = NextResponse.next();
  if (request.cookies.has(sessionCookie) && !request.cookies.has(memberCookie)) {
    response.cookies.set(memberCookie, "1", {
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }
  return response;
}

/**
 * Üyelere açık adreslerin ön kapısı: oturum çerezi olmayanı girişe yollar. Çerezin geçerliliğine
 * burada bakılmaz; her üye sayfası `requireUser` ile oturumu veritabanından doğrular.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (pathname.startsWith(invitationPath)) return openPage(request);
  // Düğme ve form işlemleri kendi yanıtını verir; yönlendirilirse ekranda yazılan kaybolur.
  if (request.headers.has("next-action")) return NextResponse.next();

  if (!request.cookies.has(sessionCookie)) {
    const login = new URL("/giris", request.url);
    login.searchParams.set("sonraki", pathname + search);
    return NextResponse.redirect(login);
  }

  return openPage(request);
}

/**
 * İlk kural yalnız oturumu olup menü çerezi olmayan üyeyi, bütün sayfalarda yakalar.
 * Sonraki her satır, adresin kendisini ve altındaki bütün sayfaları kapsar.
 */
export const config = {
  matcher: [
    {
      source: "/((?!api/|_next/|.*\\.).*)",
      has: [{ type: "cookie", key: "ilkoku_session" }],
      missing: [{ type: "cookie", key: "ilkoku_uye" }],
    },
    "/bildirimler/:path*",
    "/calisma-alanim/:path*",
    "/editor/:path*",
    "/erisim-reddedildi/:path*",
    "/eserlerim/:path*",
    "/favorilerim/:path*",
    "/gelirler/:path*",
    "/geri-bildirimler/:path*",
    "/harita/:path*",
    "/hesabim/:path*",
    "/icerik/:path*",
    "/kesfet/:path*",
    "/kutuphanem/:path*",
    "/oku/:path*",
    "/okumaya-devam/:path*",
    "/okuyucu/:path*",
    "/rol-secimi/:path*",
    "/satinal/:path*",
    "/satis-erisim/:path*",
    "/sayfa-renkleri/:path*",
    "/sistem-yonetimi/:path*",
    "/hukuk/:path*",
    "/sozlesmelerim/:path*",
    "/tamamlanan-eserler/:path*",
    "/yas-dogrulama/:path*",
    "/yayinevi/:path*",
    "/yayinevleri/:path*",
    "/yazar/:path*",
    "/yazar-kesfet/:path*",
    "/yazmaya-devam/:path*",
    "/yetiskin-icerik-onayi/:path*",
    "/yorumlarim/:path*",
  ],
};
