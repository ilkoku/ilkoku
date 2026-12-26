import { permissionLabels, teamPage } from "@/content/publisher";
import type { CustomPermission } from "@/lib/publisher/permissions";

import styles from "./publisher.module.css";

export const PermissionChips = ({ permissions }: { permissions: CustomPermission[] }) => (
  <details>
    <summary>
      {teamPage.members.granted} <small>{teamPage.count(permissions.length)}</small>
    </summary>
    <ul className={styles.chips}>
      {permissions.map((key) => (
        <li key={key}>{permissionLabels[key]}</li>
      ))}
    </ul>
  </details>
);
