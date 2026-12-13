import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function source(relativePath) {
  return readFileSync(join(ROOT, relativePath), "utf8");
}

function assertContains(text, fragment, label) {
  assert.ok(
    text.includes(fragment),
    `${label} must contain ${JSON.stringify(fragment)}`,
  );
}

test("role workspaces preserve explicit role gates", () => {
  const editorAccess = source("src/features/editor-workspace/access.ts");
  const adminLayout = source("src/app/admin/layout.tsx");

  assertContains(editorAccess, 'profile.role !== "editor"', "editor workspace gate");
  assertContains(adminLayout, 'user.role !== "admin"', "admin workspace gate");
});

test("admin user control plane serializes privileged state and preserves special-role lifecycles", () => {
  const actions = source("src/features/admin/actions.ts");
  const control = source("src/features/admin/user-control.ts");

  assertContains(actions, "updateStandardUserRoleFromAdmin", "admin role action");
  assertContains(actions, "updateUserStatusFromAdmin", "admin status action");
  assertContains(control, "prisma.$transaction", "admin user control plane");
  assertContains(control, "FOR UPDATE", "admin user control plane");
  assertContains(control, "activeAdminCount", "last active admin guard");
  assertContains(control, "actorIsActiveAdmin", "stale admin session guard");
  assertContains(control, "!standardRoles.has(target.role)", "special role lifecycle guard");
  assertContains(control, 'source: "admin_user_role_changed"', "admin role audit");
  assertContains(control, 'source: "admin_user_status_changed"', "admin status audit");
  assertContains(control, "session.deleteMany", "admin suspension session revocation");
});

test("admin role review locks live authority, target user and request state before mutation", () => {
  const review = source("src/features/admin-role-requests/actions/role-request.actions.ts");

  assertContains(review, "lockLiveRoleReviewContext", "admin role review boundary");
  assertContains(review, "Array.from(new Set([actorId, requestHint.userId])).sort()", "admin role review user lock order");
  assert.ok(
    review.split("FOR UPDATE").length - 1 >= 4,
    "admin role review must lock users, role request, application/publisher and memberships",
  );
  assertContains(review, 'actor.role !== "admin"', "admin role review live role gate");
  assertContains(review, 'actor.status !== "active"', "admin role review live status gate");
  assertContains(review, "actor.deletedAt !== null", "admin role review deleted-admin gate");
  assertContains(review, "context.target.status !== \"active\"", "admin role approval target gate");
  assertContains(review, "FROM RoleRequest", "admin role request row lock");
  assertContains(review, "FROM PublisherApplication", "publisher application row lock");
  assertContains(review, "FROM PublisherMembership", "publisher membership row lock");
});

test("self-service role mutation locks the live user and cannot demote special roles", () => {
  const actions = source("src/features/auth/actions.ts");

  assertContains(actions, "selfServiceRoleSources", "self-service role boundary");
  assertContains(actions, '"reader", "writer", "editor_pending"', "self-service role boundary");
  assertContains(actions, "FROM User", "self-service role boundary");
  assertContains(actions, "FOR UPDATE", "self-service role boundary");
  assertContains(actions, "!selfServiceRoleSources.includes(current.role)", "self-service role boundary");
  assertContains(actions, "SELF_SERVICE_ROLE_CHANGE_FORBIDDEN", "self-service role boundary");
  assertContains(actions, 'source: "self_service_role_changed"', "self-service role audit");
});

test("publisher application resubmission locks the pending role request before state mutation", () => {
  const application = source("src/features/publisher-applications/actions.ts");

  assertContains(application, "prisma.$transaction", "publisher application resubmission");
  assertContains(application, "FROM RoleRequest", "publisher application resubmission");
  assertContains(application, "FOR UPDATE", "publisher application resubmission");
  assertContains(application, "status = 'pending'", "publisher application resubmission");
  assertContains(application, "lockedRequestId", "publisher application resubmission");
  assertContains(application, 'verificationStatus: "submitted"', "publisher application resubmission");
});

test("publisher permission requests re-authorize live memberships and serialize permission overrides", () => {
  const repository = source("src/features/publisher-permission-requests/repository.ts");

  assertContains(repository, "lockMemberships", "publisher permission boundary");
  assertContains(repository, "Array.from(new Set(membershipIds)).sort()", "publisher permission lock ordering");
  assert.ok(
    repository.split("FOR UPDATE").length - 1 >= 2,
    "publisher permission boundary must lock memberships and permission request rows",
  );
  assertContains(repository, "getLiveMembership", "publisher permission live membership reload");
  assertContains(repository, "isLiveMembership", "publisher permission active-state gate");
  assertContains(repository, '"manage_permissions"', "publisher permission reviewer reauthorization");
  assertContains(repository, "liveTarget.permissionOverrides", "publisher permission lost-update guard");
  assertContains(repository, "liveReviewer.permissionOverrides", "publisher permission stale reviewer guard");
  assertContains(repository, "request.status !== \"pending\"", "publisher permission terminal request guard");
});

test("custom publisher permissions keep the role's offer and contract authority", () => {
  const permissions = source("src/features/publisher-workspace/permissions.ts");

  assertContains(
    permissions,
    "const protectedPermissions = [\n    ...protectedContractPermissionKeys,\n    ...legacyTransitionPermissionKeys,\n  ]",
    "role defaults kept when custom permissions are saved",
  );
});

test("CMS access fails closed and access grants stay admin-only", () => {
  const access = source("src/lib/cms-access.ts");
  const manageAccess = source("src/app/api/cms-access-manage/route.ts");

  assertContains(access, "catch {", "CMS access lookup");
  assertContains(access, "canManage: false", "CMS access lookup");
  assertContains(access, "canPublish: false", "CMS access lookup");
  assertContains(manageAccess, "!access.isAdmin", "CMS access management");
  assertContains(manageAccess, "isSameOriginRequest(request)", "CMS access management");
});

test("CMS media writes require authenticated manager access and same-origin", () => {
  const media = source("src/app/api/cms-media-upload/route.ts");
  const educationMedia = source("src/app/api/cms-education-media-upload/route.ts");
  const sameOrigin = source("src/lib/same-origin.ts");

  assertContains(media, "isSameOriginRequest(request)", "CMS media upload");
  assertContains(media, "!access.user", "CMS media upload");
  assertContains(media, "!access.canManage", "CMS media upload");
  assertContains(media, "MAX_CMS_MEDIA_BYTES", "CMS media upload");
  assertContains(media, "detectAllowedMediaMime", "CMS media upload");
  assertContains(media, "sameOriginRequestUrl", "CMS media upload redirect");
  assertContains(educationMedia, "sameOriginRequestUrl", "CMS education media upload redirect");
  assertContains(sameOrigin, "allowedOrigins(request).has(suppliedBrowserOrigin)", "CMS redirect origin validation");
  assert.ok(!media.includes("request.url), 303"), "CMS media redirects must not use the internal request host");
  assert.ok(!educationMedia.includes("request.url), 303"), "CMS education media redirects must not use the internal request host");
});

test("published CMS content cannot be archived through manager-only authority", () => {
  const notices = source("src/app/api/content-notices/route.ts");
  const pages = source("src/features/cms/page-actions.ts");
  const guides = source("src/features/cms/guide-actions.ts");
  const faq = source("src/features/cms/faq-actions.ts");

  assertContains(notices, "prisma.$transaction", "announcement archive boundary");
  assertContains(notices, "FOR UPDATE", "announcement archive boundary");
  assertContains(
    notices,
    'notice.status === "published" && !access.canPublish',
    "announcement archive boundary",
  );
  assertContains(
    notices,
    'return "publish_forbidden" as const',
    "announcement archive boundary",
  );

  assertContains(
    pages,
    'page.status === "published"',
    "page archive boundary",
  );
  assertContains(
    pages,
    'requireCmsPublisher("/icerik/sayfalar")',
    "page archive boundary",
  );

  assertContains(
    guides,
    'guide.status === "published"',
    "guide archive boundary",
  );
  assertContains(
    guides,
    'requireCmsPublisher("/icerik/rehber")',
    "guide archive boundary",
  );

  assertContains(
    faq,
    'existing.status === "published" && !access.canPublish',
    "FAQ archive boundary",
  );
});

test("admin role view does not loop through the age gate", () => {
  const shell = source("src/components/layout/AppShell.tsx");
  const editorPassport = source(
    "src/app/editor/eserler/[workId]/pasaport/page.tsx",
  );
  const ageGate = source("src/app/yas-dogrulama/page.tsx");

  // /yas-dogrulama sends the real admin straight back, so callers must
  // decide on the stored role, not on the admin's preview role.
  assert.ok(ageGate.includes('user.role === "admin") redirect(returnTo)'));
  assert.ok(shell.includes('profile.actualRole !== "admin"'));
  assert.ok(!shell.includes('if (profile.role !== "admin")'));
  assert.ok(editorPassport.includes('profile.actualRole !== "admin"'));
});
