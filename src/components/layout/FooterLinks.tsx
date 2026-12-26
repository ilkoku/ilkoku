"use client";

import Link from "next/link";

import { accountPath } from "@/lib/account";
import type { NavLink } from "@/lib/navigation";
import { useIsMember } from "@/lib/use-is-member";
import { logoutAction } from "@/server/account/actions";

/** Alt bilgideki bağlantılar; giriş yapmış üyeye giriş ve üyelik bağlantıları yerine hesabı gösterilir. */
export function FooterLinks({ links }: { links: readonly NavLink[] }) {
  const isMember = useIsMember();

  if (isMember && links.some(({ href }) => href === "/giris")) {
    return (
      <>
        <Link href="/calisma-alanim">Çalışma Alanım</Link>
        <Link href={accountPath}>Hesabım</Link>
        <form action={logoutAction}>
          <button type="submit">Çıkış Yap</button>
        </form>
      </>
    );
  }
  return links.map(({ href, label }) => (
    <Link key={href} href={href} prefetch={false}>
      {label}
    </Link>
  ));
}
