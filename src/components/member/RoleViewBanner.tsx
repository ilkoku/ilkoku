import { roleNames } from "@/content/account";
import { roleView } from "@/content/admin/role-view";
import type { User } from "@/generated/prisma/client";
import { getRoleView } from "@/server/account/role-view";
import { endViewAction } from "@/server/admin/role-view-actions";

import styles from "./role-view.module.css";

const { banner } = roleView;

/** Yönetici bir rol görünümündeyken sayfanın üstünde durur. */
export async function RoleViewBanner({ user }: { user: User }) {
  const view = await getRoleView(user);
  if (!view) return null;
  return (
    <div className={styles.banner} role="status">
      <p>
        <strong>{banner.title(roleNames[view.role])}</strong> {banner.text}
      </p>
      <form action={endViewAction}>
        <button type="submit">{banner.end}</button>
      </form>
    </div>
  );
}
