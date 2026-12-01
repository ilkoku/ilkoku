import Link from "next/link";

import {
  publicLegalLinks,
} from "@/lib/public-site-navigation";

const homepageTrustHrefs = [
  "/hakkimizda",
  "/iletisim",
  "/yasal/kullanim-sartlari",
  "/yasal/gizlilik-politikasi",
  "/yasal/kvkk",
] as const;

const homepageTrustLinkByHref = new Map(
  publicLegalLinks.map((link) => [link.href, link] as const),
);

export function HomepageTrustLinks() {
  return (
    <nav className="nx-home-trust-links" aria-label="Kurumsal ve yasal bilgiler">
      <ul>
        {homepageTrustHrefs.map((href) => {
          const link = homepageTrustLinkByHref.get(href);
          if (!link) return null;

          return (
            <li key={link.href}>
              <Link prefetch={false} href={link.href}>
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
