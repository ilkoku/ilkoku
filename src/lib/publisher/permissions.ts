import type { PublisherMemberRole } from "@/generated/prisma/client";

/** Üyeye tek tek verilebilen yetkiler, ekip ekranındaki bölümleriyle. */
export const permissionGroups = [
  { title: "Keşif", keys: ["discover_works", "discover_authors"] },
  { title: "Etkileşim", keys: ["like_work", "like_author", "favorite_work", "favorite_author", "follow_author"] },
  { title: "Paylaşım", keys: ["share_internal", "share_email", "view_shared_items"] },
  { title: "İlkOku editör talepleri", keys: ["request_editor_review", "view_editor_requests"] },
  {
    title: "İçerik ve dosyalar",
    keys: ["view_authorized_passport", "view_authorized_content", "view_files", "download_files"],
  },
  { title: "Yönetim", keys: ["manage_members", "manage_permissions"] },
] as const;

export type CustomPermission = (typeof permissionGroups)[number]["keys"][number];

/** Yalnız rolle gelen yetkiler; üyeye özel yetki listesi bunları ne ekler ne kaldırır. */
const submissionKeys = ["view_submission", "decide_submission", "add_internal_note"] as const;
const contractKeys = ["manage_contract", "manage_publication_plan"] as const;
type RolePermission = (typeof submissionKeys | typeof contractKeys)[number];

export type Permission = CustomPermission | RolePermission;

export const customPermissions: readonly CustomPermission[] = permissionGroups.flatMap(({ keys }) => [...keys]);

const isCustom = (key: unknown): key is CustomPermission => customPermissions.some((permission) => permission === key);

const defaults: Record<PublisherMemberRole, { fixed: readonly RolePermission[]; custom: readonly CustomPermission[] }> = {
  owner: { fixed: [...submissionKeys, ...contractKeys], custom: customPermissions },
  manager: { fixed: submissionKeys, custom: customPermissions.filter((key) => key !== "manage_permissions") },
  submissions_manager: {
    fixed: submissionKeys,
    custom: [
      "discover_works",
      "discover_authors",
      "share_internal",
      "view_shared_items",
      "request_editor_review",
      "view_editor_requests",
      "view_authorized_passport",
      "view_authorized_content",
      "view_files",
      "download_files",
    ],
  },
  editorial: {
    fixed: [],
    custom: ["view_shared_items", "view_authorized_passport", "view_authorized_content", "view_files"],
  },
  // Yönettiği sözleşmenin ve planın bulunduğu başvuruyu açabilmesi gerekir; karar yetkisi yoktur.
  contract_manager: { fixed: ["view_submission", ...contractKeys], custom: ["view_shared_items", "view_files", "download_files"] },
  reviewer: { fixed: [], custom: ["view_shared_items"] },
  viewer: { fixed: [], custom: ["view_shared_items"] },
};

/** Yayınevi sahibinin rolü davetle verilmez, ekip ekranından değiştirilmez. */
export type TeamRole = Exclude<PublisherMemberRole, "owner">;
export const teamRoles = Object.keys(defaults).filter((role) => role !== "owner") as TeamRole[];

export const defaultPermissions = (role: PublisherMemberRole) => defaults[role].custom;

export type Seat = { role: PublisherMemberRole; permissionOverrides: unknown };

/** Üyenin tek tek verilebilen yetkileri: kendisine özel liste varsa o, yoksa rolünün varsayılanı. */
export const customPermissionsOf = ({ role, permissionOverrides }: Seat): CustomPermission[] =>
  role === "owner" || permissionOverrides === null
    ? [...defaults[role].custom]
    : customPermissions.filter((key) => Array.isArray(permissionOverrides) && permissionOverrides.includes(key));

export const permissionsOf = (seat: Seat): Permission[] => [...defaults[seat.role].fixed, ...customPermissionsOf(seat)];

export const can = (seat: Seat, permission: Permission) => permissionsOf(seat).includes(permission);

/**
 * Yöneten üyenin verebileceği yetkiler: kendisinde olmayanı ne verebilir ne alabilir; üyede zaten
 * varsa olduğu gibi kalır.
 */
export const grantedBy = (
  manager: readonly Permission[],
  wanted: readonly CustomPermission[],
  current: readonly CustomPermission[] = [],
) => customPermissions.filter((key) => (manager.includes(key) ? wanted : current).includes(key));

export const readPermissions = (values: unknown[]) => [...new Set(values)].filter(isCustom);
