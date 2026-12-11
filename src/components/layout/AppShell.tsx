import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { Sidebar } from "@/components/layout/Sidebar";
import { UserArea } from "@/components/layout/UserArea";
import { AdminRoleViewBanner } from "@/components/layout/AdminRoleViewBanner";
import type { AuthProfile } from "@/features/auth/profile";
import { getRoleNavigation } from "@/features/auth/destination";
import { getSidebarBadges } from "@/features/navigation/sidebar-badges";
import {
  getPublisherNavigationPermissions,
} from "@/features/publisher-discovery/access";
import { WriterThemeHydrator } from "@/features/writer-theme/WriterThemeHydrator";
import { getAdultContentAccess } from "@/lib/adult-content-access";
import { CURRENT_PATH_HEADER } from "@/lib/auth/request-session";
import styles from "@/features/admin-role-view/AdminRoleView.module.css";
import "@/features/writer-theme/writer-theme-customization.css";
import "@/features/writer/writer-dashboard-hero-border.css";
import "@/features/reader/reader-role-gold-frame.css";
import "@/features/writer/writer-role-gold-frame.css";
import "@/features/writer/writer-role-gold-frame-extra.css";
import "@/features/editor-workspace/editor-workspace.css";

/** Yalnız site içi, kapının kendisine dönmeyen bir yol kabul edilir. */
function safeReturnPath(value: string | null) {
  if (
    !value ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\") ||
    value.startsWith("/yas-dogrulama")
  ) {
    return null;
  }

  return value;
}

type AppShellProps = {
  breadcrumbLabels?: Record<string, string>;
  children: ReactNode;
  profile: AuthProfile;
};

export async function AppShell({
  breadcrumbLabels,
  children,
  profile,
}: AppShellProps) {
  /*
   * Admin rol görünümünde profile.role görünüm rolüdür (örn. writer).
   * Yaş kapısı gerçek role bakmalı: /yas-dogrulama admini geri
   * gönderdiği için aksi halde sonsuz yönlendirme döngüsü oluşur.
   */
  if (profile.actualRole !== "admin") {
    const adultAccess = await getAdultContentAccess(profile.id);
    if (adultAccess.needsBirthDate) {
      // Doğrulamadan sonra kullanıcı açmak istediği sayfaya dönsün;
      // yol bilinmiyorsa rolün çalışma alanına.
      const returnPath =
        safeReturnPath((await headers()).get(CURRENT_PATH_HEADER)) ??
        (await getRoleNavigation(profile)).workspaceHref;
      redirect(
        `/yas-dogrulama?sonraki=${encodeURIComponent(returnPath)}`,
      );
    }
  }

  const shouldLoadPublisherPermissions =
    profile.role === "publisher" ||
    Boolean(profile.adminPublisherView);

  const [badges, publisherPermissions] =
    await Promise.all([
      profile.adminPublisherView
        ? Promise.resolve({})
        : getSidebarBadges({
            id: profile.id,
            role: profile.role,
          }),
      shouldLoadPublisherPermissions
        ? getPublisherNavigationPermissions(
            profile.id,
          )
        : Promise.resolve([]),
    ]);

  return (
    <div className="app-shell" data-role={profile.role}>
      {profile.role === "writer" ? (
        <WriterThemeHydrator userId={profile.id} />
      ) : null}

      <Sidebar
        adminPublisherView={profile.adminPublisherView}
        badges={badges}
        publisherPermissions={
          publisherPermissions
        }
        role={profile.role}
      />

      <main className="main-area">
        {profile.adminRoleView ? (
          <AdminRoleViewBanner
            publisherView={profile.adminPublisherView}
            role={profile.adminRoleView}
          />
        ) : null}

        <header className="dashboard-header">
          <Breadcrumb segmentOverrides={breadcrumbLabels} />
          <UserArea profile={profile} />
        </header>

        <div
          className={[
            "main-area__content",
            profile.adminPublisherView
              ? styles.previewContent
              : "",
          ]
            .filter(Boolean)
            .join(" ")}
          data-admin-publisher-readonly={
            profile.adminPublisherView
              ? "true"
              : undefined
          }
        >
          {children}
        </div>
      </main>
    </div>
  );
}
