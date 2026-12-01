import { PublicSiteFooter, type HomepageFooterProps } from "@/components/content/PublicSiteFooter";

// Every public route uses the exact same footer markup and responsive stylesheet.
import "@/app/nasil-calisir/public-trust-footer.css";

export default function LiveHomepageFooter(props: HomepageFooterProps) {
  return <PublicSiteFooter variant="landing" {...props} />;
}
