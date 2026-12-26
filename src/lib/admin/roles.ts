import type { UserRole } from "@/generated/prisma/client";

/** Yöneticinin listeden doğrudan verebildiği roller. */
export const standardRoles = ["reader", "writer"] as const satisfies UserRole[];

export const isStandardRole = (role: UserRole) => standardRoles.some((standard) => standard === role);
