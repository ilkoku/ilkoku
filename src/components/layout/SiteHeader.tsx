import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/brand/ilkoku-logo-desktop-retina.png";
import { brand } from "@/lib/brand";
import { siteText } from "@/server/content/texts";

import { AccountMenu } from "./AccountMenu";
import { HeaderNavigation } from "./HeaderNavigation";
import styles from "./SiteHeader.module.css";

export async function SiteHeader() {
  const { positioning, menus } = (await siteText("frame")).header;

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link href="/" className={styles.logo} aria-label={`${brand.name} ana sayfa`}>
          <Image src={logo} alt={brand.name} loading="eager" sizes="62px" />
        </Link>
        <p className={styles.positioning}>{positioning}</p>
        <HeaderNavigation menus={menus} />
        <AccountMenu />
      </div>
    </header>
  );
}
