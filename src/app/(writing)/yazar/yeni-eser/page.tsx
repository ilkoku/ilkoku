import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import logo from "@/assets/brand/ilkoku-logo-desktop-retina.png";
import night from "@/components/account/night.module.css";
import { RoleViewBanner } from "@/components/member/RoleViewBanner";
import { WorkForm } from "@/components/writer/WorkForm";
import { newWorkPage as page } from "@/content/writer";
import { genreGroups } from "@/lib/writer/genres";
import { getSession } from "@/server/account/session";
import { requireWriter } from "@/server/writer/access";
import { isMinor } from "@/server/writer/minor";
import { createWorkAction } from "@/server/writer/work-actions";

import styles from "./page.module.css";

export const metadata: Metadata = { title: page.seoTitle, robots: { index: false, follow: false } };

export default async function NewWorkPage() {
  const { id } = await requireWriter("/yazar/yeni-eser");
  const session = await getSession();

  return (
    <main className={styles.page}>
      {session ? <RoleViewBanner user={session.user} /> : null}
      <div className={styles.card}>
        <Image src={logo} alt="İlkOku" sizes="80px" priority />
        <header>
          <div>
            <p className={night.eyebrow}>{page.eyebrow}</p>
            <h1>{page.title}</h1>
          </div>
          <Link href="/eserlerim" aria-label="Vazgeç ve eserlerine dön">
            ×
          </Link>
        </header>
        <WorkForm action={createWorkAction} submit="Yazmaya Başla" genreGroups={genreGroups} isMinor={await isMinor(id)} />
      </div>
    </main>
  );
}
