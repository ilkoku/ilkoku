"use client";

import Link from "next/link";

import { ActionButton } from "@/components/writer/ActionButton";
import desk from "@/components/writer/desk.module.css";
import { publisherRequestsPage as page } from "@/content/editor";
import type { PublisherRequest } from "@/lib/editor/types";
import { dateTime } from "@/lib/format";
import { withReturnPath } from "@/lib/return-path";
import { claimRequestAction } from "@/server/editor/request-actions";

import styles from "./reviews.module.css";

/** Yayınevinin İlkOku editörlerinden istediği inceleme. */
export function RequestCard({ request }: { request: PublisherRequest }) {
  const { id, status, note, publisher, requester, createdAt, isCompensated, work } = request;
  const { facts, actions } = page;

  return (
    <li className={styles.request}>
      <header>
        <div>
          <h3>{work.title}</h3>
          <p>{work.author}</p>
        </div>
        <span className={desk.badge}>{publisher}</span>
      </header>
      <p>{note}</p>
      <small>
        {facts.date}: {dateTime(createdAt)} · {facts.requester}: {requester}
        {status === "completed" && isCompensated ? ` · ${page.compensation}` : null}
      </small>
      <div className={styles.links}>
        <Link className={desk.outline} href={withReturnPath(`/kitap/${work.slug}`, page.path)}>
          {actions.work}
        </Link>
        {status === "waiting" ? (
          <ActionButton
            label={actions.claim}
            className={desk.primary}
            question={page.claimQuestion(work.title)}
            action={() => claimRequestAction(id)}
          />
        ) : (
          <Link className={desk.primary} href={`${page.path}/${id}`}>
            {status === "completed" ? actions.report : actions.continue}
          </Link>
        )}
      </div>
    </li>
  );
}
