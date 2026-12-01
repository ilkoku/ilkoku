import { PublicSiteFooter, type HomepageFooterProps } from "@/components/content/PublicSiteFooter";
import { getPublicSiteIdentity } from "@/lib/site-identity";
import { getBookIndexFooterDiscoveryEnabled } from "@/lib/book-index/public-access";

// Every public route uses the exact same footer markup and responsive stylesheet.
import "@/app/nasil-calisir/public-trust-footer.css";

export default async function LiveHomepageFooter(props: HomepageFooterProps) {
  const [identity, bookIndexPublished] = await Promise.all([
    props.identity ? Promise.resolve(props.identity) : getPublicSiteIdentity(),
    props.bookIndexPublished !== undefined
      ? Promise.resolve(props.bookIndexPublished)
      : getBookIndexFooterDiscoveryEnabled().catch(() => false),
  ]);
  return (
    <PublicSiteFooter
      variant="landing"
      {...props}
      identity={identity}
      bookIndexPublished={bookIndexPublished}
    />
  );
}
