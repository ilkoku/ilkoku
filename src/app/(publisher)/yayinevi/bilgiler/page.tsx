import { AccountForm } from "@/components/account/AccountForm";
import { Field, TextArea } from "@/components/account/Field";
import { Avatar } from "@/components/member/Avatar";
import { Facts } from "@/components/publisher/Facts";
import styles from "@/components/publisher/publisher.module.css";
import { WriterHero } from "@/components/writer/WriterHero";
import { profilePage as page, publisherPaths } from "@/content/publisher";
import { requireMember } from "@/server/publisher/access";
import { saveProfileAction } from "@/server/publisher/actions";
import { getProfile } from "@/server/publisher/profile";

export const metadata = { title: page.seoTitle };

export default async function PublisherProfilePage() {
  const { member } = await requireMember(publisherPaths.profile, "manage_members");
  const publisher = await getProfile(member);
  const { fields, locked } = page;

  return (
    <>
      <WriterHero eyebrow={member.publisher} title={page.title} text={page.text}>
        <Avatar className={styles.logo} name={publisher.companyName} url={publisher.logoUrl} />
      </WriterHero>
      <section className={styles.card}>
        <AccountForm action={saveProfileAction} submit={page.submit}>
          <TextArea
            label={fields.description}
            name="description"
            rows={6}
            minLength={20}
            maxLength={5000}
            defaultValue={publisher.description ?? ""}
            required
          />
          <div className={styles.pairs}>
            <Field label={fields.logoUrl} hint={page.logoHint} name="logoUrl" type="url" maxLength={500} placeholder="https://" defaultValue={publisher.logoUrl ?? ""} />
            <Field label={fields.websiteUrl} name="websiteUrl" type="url" maxLength={500} placeholder="https://" defaultValue={publisher.websiteUrl ?? ""} />
            <Field label={fields.corporateEmail} name="corporateEmail" type="email" maxLength={320} defaultValue={publisher.corporateEmail ?? ""} required />
            <Field label={fields.corporatePhone} name="corporatePhone" type="tel" maxLength={24} defaultValue={publisher.corporatePhone ?? ""} required />
            <Field label={fields.city} name="city" maxLength={120} defaultValue={publisher.city ?? ""} required />
            <Field label={fields.district} name="district" maxLength={120} defaultValue={publisher.district ?? ""} required />
          </div>
          <TextArea label={fields.address} name="address" rows={3} minLength={10} maxLength={1000} defaultValue={publisher.address ?? ""} required />
        </AccountForm>
      </section>
      <section className={styles.card}>
        <h2>{locked.title}</h2>
        <p>{locked.text}</p>
        <Facts
          facts={[
            { name: locked.facts.name, value: publisher.companyName },
            { name: locked.facts.legal, value: publisher.legalCompanyName ?? "—" },
            { name: locked.facts.tax, value: [publisher.taxOffice, publisher.taxNumber].filter(Boolean).join(" · ") || "—" },
            { name: locked.facts.registry, value: publisher.registryNumber ?? "—" },
          ]}
        />
      </section>
    </>
  );
}
