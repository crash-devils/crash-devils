// Origin of the separately deployed PHR demo, e.g. https://phr-demo.vercel.app
// Without it /phr_demo is simply not served. Read at build time: redeploy after changing it.
const phrDemoOrigin = process.env.PHR_DEMO_ORIGIN?.replace(/\/+$/, "");

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    // Proposal demos stay accessible by direct link but are not marketing pages.
    return ["/srp/:path*", "/lundvt/:path*", "/phr_demo/:path*", "/api/:path*"].map(source => ({
      source, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
    }));
  },
  async rewrites() {
    // Case studies are static pages: public/cases/<slug>/index.html
    const cases = { source: "/cases/:slug", destination: "/cases/:slug/index.html" };
    // Lund redesign concept: a prebuilt single-page app in public/lundvt. Real files (assets,
    // favicon) are served first, every other path gets index.html and is routed on the client.
    const lundvt = { source: "/lundvt/:path*", destination: "/lundvt/index.html" };
    // SRP proposal demo: explicit SPA routes only; missing assets keep returning 404.
    const srp = [
      { source: "/srp", destination: "/srp/index.html" },
      { source: "/srp/:section(apply|mysrp|resources|conference|admin|rpc)", destination: "/srp/index.html" },
    ];
    if (!phrDemoOrigin) return [cases, lundvt, ...srp];
    return [
      cases,
      lundvt,
      ...srp,
      // The trailing slash matters: without it the demo and Next.js redirect to each other forever.
      { source: "/phr_demo", destination: `${phrDemoOrigin}/phr_demo/` },
      { source: "/phr_demo/:path*", destination: `${phrDemoOrigin}/phr_demo/:path*` },
    ];
  },
  async redirects() {
    return [
      { source: "/cases/:slug/index.html", destination: "/cases/:slug", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/contacts", destination: "/#contact", permanent: true },
      { source: "/contacts-page", destination: "/#contact", permanent: true },
      { source: "/services-page", destination: "/services", permanent: true },
      { source: "/careers", destination: "/", permanent: true },
      { source: "/careers-page", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
