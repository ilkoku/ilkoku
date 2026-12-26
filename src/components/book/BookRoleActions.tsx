import Link from "next/link";

import day from "@/components/account/day.module.css";
import { ClaimButton } from "@/components/editor/ClaimButton";
import site from "@/components/ui/site.module.css";
import { offerPath, workLinks } from "@/content/publisher";
import type { User } from "@/generated/prisma/client";
import { isApprovedEditor } from "@/server/editor/access";
import { findClaimable } from "@/server/editor/pool";
import { getMember, hasPermission } from "@/server/publisher/access";

import styles from "./book.module.css";

type BookRoleActionsProps = { user: User; workId: string; title: string };

/** Kitaba bakan editörün incelemeye alma, yayınevi çalışanının teklif verme düğmesi. */
export async function BookRoleActions({ user, workId, title }: BookRoleActionsProps) {
  if ((await isApprovedEditor(user)) && (await findClaimable(user.id, [{ id: workId }])).has(workId)) {
    return (
      <span className={`${day.day} ${styles.role}`}>
        <ClaimButton workId={workId} title={title} stage="first" className={site.secondary} />
      </span>
    );
  }
  const member = await getMember(user.id);
  return member && hasPermission(member, "decide_submission") ? (
    <Link className={site.secondary} href={offerPath(workId)}>
      {workLinks.offer}
    </Link>
  ) : null;
}
