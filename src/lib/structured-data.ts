import { brand, siteUrl } from "@/lib/brand";

export type Crumb = { name: string; path: string };

export const absoluteUrl = (path: string) => new URL(path, siteUrl).toString();

export const organization = { "@type": "Organization", name: brand.name, url: absoluteUrl("/") };

export const website = { "@type": "WebSite", name: brand.name, url: absoluteUrl("/") };

export function breadcrumbs(crumbs: readonly Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "Ana Sayfa", path: "/" }, ...crumbs].map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}
