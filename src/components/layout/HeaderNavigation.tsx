"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FocusEvent } from "react";

import type { NavMenu } from "@/lib/navigation";

import styles from "./SiteHeader.module.css";

const CLOSE_DELAY_MS = 140;

function MenuGroups({ menu, onNavigate }: { menu: NavMenu; onNavigate: () => void }) {
  return (
    <div className={styles.groups} style={{ "--columns": menu.groups.length } as CSSProperties}>
      {menu.groups.map((group) => (
        <section key={group.title}>
          <h2>{group.title}</h2>
          {group.links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              prefetch={false}
              data-primary={link.href === menu.href || undefined}
              onClick={onNavigate}
            >
              {link.label}
            </Link>
          ))}
        </section>
      ))}
    </div>
  );
}

/** Başka sayfaya geçilince menü, bağlantı nereden açılmış olursa olsun kapalı başlar. */
export function HeaderNavigation({ menus }: { menus: readonly NavMenu[] }) {
  return <Menus key={usePathname()} menus={menus} />;
}

function Menus({ menus }: { menus: readonly NavMenu[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileId, setMobileId] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const closeAll = useCallback(() => {
    cancelClose();
    setOpenId(null);
    setMobileOpen(false);
    setMobileId(null);
  }, [cancelClose]);

  const scheduleClose = () => {
    cancelClose();
    timer.current = setTimeout(() => setOpenId(null), CLOSE_DELAY_MS);
  };

  const open = (id: string) => {
    cancelClose();
    setOpenId(id);
  };

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) scheduleClose();
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAll();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      cancelClose();
    };
  }, [cancelClose, closeAll]);

  const mobileMenu = menus.find((menu) => menu.id === mobileId);

  return (
    <div className={styles.band}>
      <div className={styles.desktop} onMouseEnter={cancelClose} onMouseLeave={scheduleClose} onBlur={onBlur}>
        <nav aria-label="Ana menü">
          {menus.map((menu) => (
            <div key={menu.id}>
              <Link
                href={menu.href}
                prefetch={false}
                className={styles.trigger}
                data-active={menu.id === openId || undefined}
                onMouseEnter={() => open(menu.id)}
                onClick={closeAll}
              >
                {menu.label}
              </Link>
              {/* Yalnız klavyeyle gezene görünür; fareyle menü üstüne gelince açılır. */}
              <button
                type="button"
                className={styles.expand}
                aria-label={`${menu.label} alt menüsü`}
                aria-expanded={menu.id === openId}
                aria-controls={`ust-menu-${menu.id}`}
                onClick={() => (menu.id === openId ? closeAll() : open(menu.id))}
              >
                <span aria-hidden="true">⌄</span>
              </button>
              <div id={`ust-menu-${menu.id}`} className={styles.panel} hidden={menu.id !== openId}>
                {menu.id === openId ? <MenuGroups menu={menu} onNavigate={closeAll} /> : null}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className={styles.mobile}>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={mobileOpen}
          aria-controls="mobil-menu"
          onClick={() => {
            setMobileId(null);
            setMobileOpen((value) => !value);
          }}
        >
          <span aria-hidden="true">{mobileOpen ? "×" : "☰"}</span> Menü
        </button>
        <div id="mobil-menu" className={styles.drawer} hidden={!mobileOpen}>
          {mobileMenu ? (
            <>
              <button type="button" className={styles.back} onClick={() => setMobileId(null)}>
                <span aria-hidden="true">‹</span> Geri
              </button>
              <p className={styles.drawerTitle}>{mobileMenu.label}</p>
              <MenuGroups menu={mobileMenu} onNavigate={closeAll} />
            </>
          ) : (
            <nav aria-label="Mobil ana menü">
              {menus.map((menu) => (
                <div key={menu.id} className={styles.drawerRow}>
                  <Link href={menu.href} prefetch={false} onClick={closeAll}>{menu.label}</Link>
                  <button type="button" aria-label={`${menu.label} alt menüsünü aç`} onClick={() => setMobileId(menu.id)}>
                    <span aria-hidden="true">›</span>
                  </button>
                </div>
              ))}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
