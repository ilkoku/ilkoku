"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Fragment, useEffect, useState, type ReactNode } from "react";

import logo from "@/assets/brand/ilkoku-logo-desktop-retina.png";
import { Dropdown } from "@/components/ui/Dropdown";
import { useLook } from "@/components/writer/colors/ColorsProvider";
import { memberFrame } from "@/content/reader";
import { accountPath } from "@/lib/account";
import { currentItem, type NavigationItem } from "@/lib/member-navigation";
import { logoutAction } from "@/server/account/actions";

import { Avatar } from "./Avatar";
import styles from "./member.module.css";

type MemberFrameProps = {
  navigation: readonly NavigationItem[];
  /** Çalışma alanının ana sayfası; rolün yeni sitede alanı yoksa boş. */
  home: string | null;
  account: string;
  name: string;
  avatarUrl: string | null;
  /** Menü satırlarının yanındaki bekleyen sayıları, adrese göre. */
  unread: Record<string, number>;
  children: ReactNode;
};

/** Üye alanlarının ortak çerçevesi: solda alan menüsü, üstte yer adı ve hesap menüsü. */
export function MemberFrame({
  navigation,
  home,
  account,
  name,
  avatarUrl,
  unread,
  children,
}: MemberFrameProps) {
  const pathname = usePathname();
  const { look, style } = useLook();
  const [isOpen, setIsOpen] = useState(false);
  const current = currentItem(navigation, pathname, useSearchParams());
  const place = [...(current?.place ?? current?.label ?? "").split(" / "), current?.pages?.[pathname]].filter(Boolean);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <div className={`${styles[look]} ${styles.frame}`} data-layout="open" style={style}>
      <a className={styles.skip} href="#icerik">
        İçeriğe geç
      </a>

      <aside id="alan-menusu" className={styles.sidebar} data-open={isOpen}>
        <Link href="/" className={styles.logo} aria-label="İlkOku ana sayfası">
          <Image src={logo} alt="" sizes="160px" priority />
        </Link>
        <nav aria-label="Alan menüsü">
          {navigation.map((item) => (
            <Fragment key={item.href}>
              {item.group ? <p>{item.group}</p> : null}
              <Link href={item.href} aria-current={item === current ? "page" : undefined} onClick={() => setIsOpen(false)}>
                {item.label}
                {unread[item.href] ? (
                  <span aria-label={`${unread[item.href]} bekleyen`}>
                    {unread[item.href] > 99 ? "99+" : unread[item.href]}
                  </span>
                ) : null}
              </Link>
            </Fragment>
          ))}
        </nav>
        <p>{memberFrame.release}</p>
      </aside>
      {isOpen ? (
        <button type="button" className={styles.backdrop} aria-label="Menüyü kapat" onClick={() => setIsOpen(false)} />
      ) : null}

      <div className={styles.column}>
        <header className={styles.header}>
          <button
            type="button"
            className={styles.toggle}
            aria-label={isOpen ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={isOpen}
            aria-controls="alan-menusu"
            onClick={() => setIsOpen(!isOpen)}
          >
            <span aria-hidden="true" />
          </button>
          <p className={styles.place}>
            {place.map((part) => (
              <span key={part}>{part}</span>
            ))}
          </p>

          <Dropdown
            className={styles.account}
            summary={
              <>
                <span className="sr-only">Hesap menüsünü aç:</span>
                <span className={styles.identity}>
                  <small>{account}</small>
                  <strong>{name}</strong>
                </span>
                <Avatar className={styles.avatar} name={name} url={avatarUrl} />
              </>
            }
          >
            <div className={styles.menu}>
              <p>
                <strong>{name}</strong>
                <small>{account}</small>
              </p>
              <Link href={accountPath}>Hesabım</Link>
              <Link href="/">{memberFrame.site}</Link>
              {home ? (
                <Link href={home}>
                  {memberFrame.workspace}
                  {navigation.some(({ href }) => href === home) ? <small>{memberFrame.here}</small> : null}
                </Link>
              ) : null}
              <form action={logoutAction}>
                <button type="submit">Çıkış Yap</button>
              </form>
            </div>
          </Dropdown>
        </header>

        <main id="icerik" className={styles.main}>
          {children}
        </main>
      </div>
    </div>
  );
}
