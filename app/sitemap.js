import { SERVICES, servicePath } from "@/modules/Services/catalog";
import { CASES } from "@/modules/CasesPage/constants";
import { SITE_URL } from "@/shared/seo.mjs";

export default function sitemap() {
  // Avoid invented last-modified timestamps. Add dates only when a reliable
  // content-level update date is maintained.
  const paths = ["/", "/services", ...SERVICES.map(servicePath), "/mvp-calculator", "/mvp-development-cost", "/cases", ...CASES.map(({ slug }) => `/cases/${slug}`)];
  return paths.map((path) => ({ url: SITE_URL + path }));
}
