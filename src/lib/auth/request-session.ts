import { NextResponse, type NextRequest } from "next/server";
import type { UserRole } from "@/types/database";
import { hashSessionToken, SESSION_COOKIE } from "./session";

export type SessionRole = UserRole | "admin";

export interface SessionProfile {
  hasActivePublisherMembership: boolean;
  role: SessionRole;
  roleApprovedAt: string | null;
}

/**
 * Proxy'nin sayfaya ilettiği istek yolu (pathname + query). Sunucu
 * bileşenleri bir kapıya (ör. yaş doğrulama) yönlendirirken kullanıcıyı
 * sonra aynı sayfaya geri getirmek için okur. İstemciden gelen aynı adlı
 * başlık proxy'de her zaman ezilir.
 */
export const CURRENT_PATH_HEADER = "x-ilkoku-current-path";

export async function getRequestSession(
  request: NextRequest,
  includeProfile = false,
  forwardedHeaders?: Headers,
) {
  const response = NextResponse.next({
    request: { headers: forwardedHeaders ?? request.headers },
  });
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (!token) {
    return { authenticated: false, configured: true, profile: null, response };
  }

  try {
    const { prisma } = await import("@/lib/prisma");
    const session = await prisma.session.findUnique({
      where: { tokenHash: hashSessionToken(token) },
      include: { user: true },
    });

    if (!session || !session.user) {
      response.cookies.delete(SESSION_COOKIE);
      return { authenticated: false, configured: true, profile: null, response };
    }

    const accountUnavailable =
      session.user.status !== "active" ||
      session.user.isBanned ||
      session.user.deletedAt !== null;

    if (
      session.expiresAt <= new Date() ||
      accountUnavailable
    ) {
      await prisma.session.deleteMany({
        where: { id: session.id },
      });
      response.cookies.delete(SESSION_COOKIE);

      return {
        authenticated: false,
        configured: true,
        profile: null,
        response,
      };
    }

    let profile: SessionProfile | null = null;

    if (includeProfile) {
      let roleApprovedAt: string | null = null;
      const activePublisherMembership =
        await prisma.publisherMembership.findFirst({
          where: {
            active: true,
            publisher: {
              active: true,
              archivedAt: null,
              verified: true,
            },
            userId: session.user.id,
          },
          select: { id: true },
        });

      if (session.user.role === "editor" || session.user.role === "publisher") {
        const approval = await prisma.roleRequest.findFirst({
          where: {
            requestedRole: session.user.role,
            status: "approved",
            userId: session.user.id,
          },
          orderBy: { reviewedAt: "desc" },
          select: { reviewedAt: true },
        });
        roleApprovedAt = approval?.reviewedAt?.toISOString() ?? null;
      }

      profile = {
        hasActivePublisherMembership: Boolean(
          activePublisherMembership,
        ),
        role: session.user.role as SessionRole,
        roleApprovedAt,
      };
    }

    return { authenticated: true, configured: true, profile, response };
  } catch {
    response.cookies.delete(SESSION_COOKIE);
    return { authenticated: false, configured: false, profile: null, response };
  }
}
