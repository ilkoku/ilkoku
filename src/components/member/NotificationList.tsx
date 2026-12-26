"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";

import { notificationsPage } from "@/content/reader";
import { dateTime } from "@/lib/format";
import { markAllNotificationsAction, markNotificationAction } from "@/server/notifications/actions";
import type { MemberNotification } from "@/server/notifications/list";

import styles from "./notifications.module.css";

type NotificationListProps = {
  notifications: MemberNotification[];
  isUnreadFirst?: boolean;
  /** Listede yalnız bu türdeki kayıtların bildirimleri varsa; toplu okundu işareti de onlarla sınırlı kalır. */
  relatedType?: string;
};

const texts = notificationsPage.list;

/** Bildirim açılınca okunmuş sayılır; zarf düğmesi okundu durumunu elle değiştirir. */
export function NotificationList({ notifications, isUnreadFirst = false, relatedType }: NotificationListProps) {
  // Okunmamışlar sayfa açılırkenki hâliyle öne alınır; okunan satır yazarın elinin altından kaymaz.
  const [first] = useState(() => new Set(isUnreadFirst ? notifications.flatMap(({ id, isRead }) => (isRead ? [] : [id])) : []));
  // Süzülen liste seçildiği andaki okunmamışlardır; açılıp okunan bildirim yerinde kalır.
  const [shown, setShown] = useState<Set<string> | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [items, setItem] = useOptimistic(notifications, (current, change: { id?: string; isRead: boolean }) =>
    current.map((item) => (change.id === undefined || item.id === change.id ? { ...item, isRead: change.isRead } : item)),
  );

  const mark = (id: string, isRead: boolean) =>
    startTransition(async () => {
      setItem({ id, isRead });
      await markNotificationAction({ id, isRead });
    });

  const markAll = () =>
    startTransition(async () => {
      setItem({ isRead: true });
      if (shown) setShown(new Set());
      await markAllNotificationsAction(relatedType);
    });

  const unread = items.filter(({ isRead }) => !isRead);
  const listed = shown ? items.filter(({ id }) => shown.has(id)) : items;
  const ordered = [...listed.filter(({ id }) => first.has(id)), ...listed.filter(({ id }) => !first.has(id))];

  return (
    <>
      <div className={styles.tools}>
        <button type="button" aria-pressed={shown === null} onClick={() => setShown(null)}>
          {texts.all} ({items.length})
        </button>
        <button type="button" aria-pressed={shown !== null} onClick={() => setShown(new Set(unread.map(({ id }) => id)))}>
          {texts.unread} ({unread.length})
        </button>
        <button type="button" aria-disabled={unread.length === 0} onClick={unread.length === 0 ? undefined : markAll}>
          {texts.markAll}
        </button>
      </div>
      {ordered.length === 0 ? <p className={styles.none}>{texts.noUnread}</p> : null}
      <ul className={styles.list}>
        {ordered.map(({ id, title, message, isRead, createdAt, href }) => {
          const isOpen = id === openId;
          const toggle = () => {
            setOpenId(isOpen ? null : id);
            if (!isOpen && !isRead) mark(id, true);
          };

          return (
            <li key={id} data-read={isRead} data-open={isOpen}>
              <header>
                <button type="button" aria-expanded={isOpen} aria-controls={`bildirim-${id}`} onClick={toggle}>
                  <span>
                    <strong>{title}</strong>
                    <time dateTime={createdAt}>{dateTime(createdAt)}</time>
                  </span>
                  <span>{isOpen ? "Kapat" : "Bildirimi aç"}</span>
                </button>
                <button
                  type="button"
                  className={styles.mark}
                  aria-label={isRead ? `${title}: okunmadı yap` : `${title}: okundu yap`}
                  onClick={() => mark(id, !isRead)}
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
                    <path d={isRead ? "M3 9.5 12 4l9 5.5V20H3zM3 9.5l9 6 9-6" : "M3 6h18v13H3zM3 6l9 7 9-7"} />
                  </svg>
                </button>
              </header>
              <div id={`bildirim-${id}`} hidden={!isOpen}>
                <p>{message}</p>
                {href ? <Link href={href}>İlgili kayda git</Link> : null}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
