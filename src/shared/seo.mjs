export const SITE_URL = "https://crashdevils.com";
export const ORGANIZATION_ID = SITE_URL + "/#organization";
export const WEBSITE_ID = SITE_URL + "/#website";
export const BRAND_IMAGE = { url: SITE_URL + "/brand/social.png", width: 1200, height: 630, alt: "Crash Devils — rapid MVP and product development" };

export function pageMetadata({ title, description, path, image = BRAND_IMAGE, type = "website" }) {
  const fullTitle = title + " | Crash Devils";
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: fullTitle, description, url: SITE_URL + (path === "/" ? "/" : path), type, siteName: "Crash Devils", images: [image] },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [image.url] },
  };
}

export const organization = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: "Crash Devils",
  alternateName: "CrashDevils",
  url: SITE_URL + "/",
  logo: { "@type": "ImageObject", url: SITE_URL + "/brand/logo.svg", width: 512, height: 512 },
  description: "Ukraine-born software product development team focused on rapid MVP development, web and mobile applications, AI integration, and ongoing product development.",
  email: "info@crashdevils.com",
  telephone: "+40747307534",
  sameAs: ["https://www.linkedin.com/company/crashdevil/"],
};
export const website = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: "Crash Devils",
  alternateName: "CrashDevils",
  url: SITE_URL + "/",
  publisher: { "@id": ORGANIZATION_ID },
  inLanguage: "en",
};
export const homeStructuredData = { "@context": "https://schema.org", "@graph": [organization, website] };

export function serviceStructuredData({ name, description, path }) {
  return {
    "@context": "https://schema.org", "@type": "Service", "@id": SITE_URL + path + "#service",
    name, description, url: SITE_URL + path,
    provider: { "@type": "Organization", "@id": ORGANIZATION_ID, name: organization.name, url: organization.url },
  };
}

export function asJsonLd(value) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
