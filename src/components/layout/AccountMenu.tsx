"use client";

import Link from "next/link";

import { Dropdown } from "@/components/ui/Dropdown";
import { accountPath } from "@/lib/account";
import { useIsMember } from "@/lib/use-is-member";
import { logoutAction } from "@/server/account/actions";

import styles from "./SiteHeader.module.css";

export function AccountMenu() {
  const isMember = useIsMember();

  return (
    <Dropdown
      className={styles.account}
      summary={
        <>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="12" cy="8" r="4" />
            <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
          </svg>
          <span className={styles.accountLabel}>{isMember ? "Hesabım" : "Giriş Yap"}</span>
          <span className="sr-only">menüsü</span>
        </>
      }
    >
      <div className={styles.accountPanel} data-cta="home_header">
        {isMember ? (
          <>
            <Link href="/calisma-alanim">Çalışma Alanım</Link>
            <Link href={accountPath}>Hesabım</Link>
            <form action={logoutAction}>
              <button type="submit">Çıkış Yap</button>
            </form>
          </>
        ) : (
          <>
            <Link href="/giris">Giriş Yap</Link>
            <Link href="/kayit">Üye Ol</Link>
          </>
        )}
      </div>
    </Dropdown>
  );
}
