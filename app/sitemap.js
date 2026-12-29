import { SERVICES, servicePath } from "@/modules/Services/catalog";
import { CASES } from "@/modules/CasesPage/constants";

export default function sitemap() {
  return [
    {
      url: "https://crashdevils.com",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...["/services", ...SERVICES.map(servicePath), "/mvp-calculator", "/cases", ...CASES.map(({ slug }) => `/cases/${slug}`)].map((path) => ({
      url: `https://crashdevils.com${path}`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    })),
  ];
}
