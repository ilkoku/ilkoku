import Link from "next/link";

import styles from "@/components/contact/contact.module.css";
import { ContactForm } from "@/components/contact/ContactForm";
import { ContactIcon } from "@/components/contact/ContactIcon";
import { JsonLd } from "@/components/seo/JsonLd";
import site from "@/components/ui/site.module.css";
import { pageMetadata } from "@/lib/metadata";
import { absoluteUrl, breadcrumbs, website } from "@/lib/structured-data";
import { siteText } from "@/server/content/texts";

export async function generateMetadata() {
  const { contact } = await siteText("contact");
  const { path, seoDescription, seoTitle } = contact;
  return pageMetadata({ title: seoTitle, description: seoDescription, path });
}

export default async function ContactPage() {
  const { contact, contactForm, message, shortcuts } = await siteText("contact");
  const { path, seoDescription, title } = contact;

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "ContactPage",
      name: title,
      description: seoDescription,
      inLanguage: "tr-TR",
      url: absoluteUrl(path),
      isPartOf: website,
    },
    breadcrumbs([{ name: title, path }]),
  ];

  return (
    <div className={styles.page}>
      <JsonLd data={structuredData} />

      <section className={styles.hero}>
        <div>
          <p className={site.eyebrow}>{contact.eyebrow}</p>
          <h1 className={styles.title}>{contact.heading} <span>{contact.highlight}</span></h1>
          <p className={styles.summary}>{contact.summary}</p>
          <ul className={styles.topics} aria-label="İletişim konuları">
            {contact.topics.map((topic) => <li key={topic}>{topic}</li>)}
          </ul>
        </div>

        <aside className={styles.shortcuts} data-cta="contact_quick_links">
          <header>
            <ContactIcon name="message" />
            <div>
              <p>{shortcuts.eyebrow}</p>
              <h2>{shortcuts.title}</h2>
            </div>
          </header>
          <ul>
            {shortcuts.items.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>
                  <ContactIcon name={item.icon} />
                  <span><strong>{item.title}</strong> {item.text}</span>
                  <b aria-hidden="true">→</b>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <section className={styles.message}>
        <div className={styles.messageCopy}>
          <p className={site.eyebrow}>{message.eyebrow}</p>
          <h2 className={site.title}>{message.title}</h2>
          <p className={styles.messageText}>{message.text}</p>
          <div className={styles.privacy}>
            <ContactIcon name="shield" />
            <p><strong>{message.privacy.title}</strong> {message.privacy.text}</p>
          </div>
        </div>
        <ContactForm texts={contactForm} />
      </section>
    </div>
  );
}
