import { PublicSiteFooter, type HomepageFooterProps } from "@/components/content/PublicSiteFooter";
import { getPublicSiteIdentity } from "@/lib/site-identity";

// Every public route uses the exact same footer markup and responsive stylesheet.
import "@/app/nasil-calisir/public-trust-footer.css";

export default async function LiveHomepageFooter(props: HomepageFooterProps) {
  const identity = props.identity ?? await getPublicSiteIdentity();
  return <PublicSiteFooter variant="landing" {...props} identity={identity} />;
}
