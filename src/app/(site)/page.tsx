import type { Metadata } from "next";

import { Benefits } from "@/components/home/Benefits";
import { Hero } from "@/components/home/Hero";
import { History } from "@/components/home/History";
import { NewWorks } from "@/components/home/NewWorks";
import { PartnerBanner } from "@/components/home/PartnerBanner";
import { Passport } from "@/components/home/Passport";
import { Roles } from "@/components/home/Roles";
import { WritingSchool } from "@/components/home/WritingSchool";
import styles from "@/components/home/home.module.css";

/** Yeni eserler en geç beş dakikada görünür. */
export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <div className={styles.home}>
      <Hero />
      <History />
      <Roles />
      <Passport />
      <Benefits />
      <WritingSchool />
      <NewWorks />
      <PartnerBanner />
    </div>
  );
}
