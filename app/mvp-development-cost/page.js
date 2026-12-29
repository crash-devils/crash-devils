import Link from "next/link";
import { ServiceHeader, ProjectCTA } from "@/modules/Services/ServicePage";
import { asJsonLd, ORGANIZATION_ID, pageMetadata, SITE_URL, BRAND_IMAGE } from "@/shared/seo.mjs";

const title = "How Much Does MVP Development Cost?";
const description = "Understand the cost of building an MVP: scope, platforms, integrations, testing and deployment. Compare first-release options and get a preliminary estimate in euros.";
const path = "/mvp-development-cost";
export const metadata = pageMetadata({ title, description, path, type: "article" });

const factors = [
  ["User roles and workflows", "A product for one kind of user is usually simpler than a marketplace with buyers, sellers and administrators. Count the end-to-end workflows, not just the screens."],
  ["Platforms", "A responsive web app may be enough to validate a transaction or business workflow. Native mobile capabilities, offline support, and multiple operating systems add implementation and testing."],
  ["Integrations", "Payments, identity, maps, notifications, external data and AI APIs all introduce dependencies. A straightforward integration differs from a custom synchronization or approval workflow."],
  ["Existing assets", "Usable designs, a working codebase and clear requirements can reduce effort. Incomplete prototypes or undocumented integrations may require additional investigation."],
  ["Delivery and operations", "Include essential security, testing, deployment and handover. Hosting, AI usage, third-party subscriptions and ongoing maintenance are separate recurring costs that depend on the product."],
];

const examples = [
  { title: "Internal scheduling tool", core: "One team, a calendar, booking creation and a basic admin view.", later: "Advanced availability rules, billing, external calendar synchronization and analytics.", href: "/web-development", label: "Web development" },
  { title: "Two-sided marketplace", core: "Buyer and provider roles, listings, a booking request, basic administration and the essential transaction flow.", later: "Automated matching, loyalty, advanced disputes and extra payment methods.", href: "/cases/car-devils", label: "Car-Devils case study" },
  { title: "AI document assistant", core: "Upload documents, extract key information, present structured results and allow users to check outputs.", later: "Complex integrations, custom models, batch processing and advanced reporting.", href: "/ai-development", label: "AI development" },
];
const article = {
  "@context": "https://schema.org", "@type": "Article", "@id": SITE_URL + path + "#article",
  headline: title, description, mainEntityOfPage: SITE_URL + path,
  image: [BRAND_IMAGE.url], author: { "@type": "Organization", "@id": ORGANIZATION_ID, name: "Crash Devils", url: SITE_URL + "/" },
  publisher: { "@id": ORGANIZATION_ID }, inLanguage: "en",
};
export default function MVPCostGuide() {
  return (
    <main className="min-h-screen bg-[#010004] text-offwhite">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: asJsonLd(article) }}/>
      <section className="border-b border-white/10 bg-[radial-gradient(ellipse_at_75%_5%,rgba(188,74,19,0.5),transparent_65%)]">
        <ServiceHeader/>
        <div className="mx-auto max-w-[1440px] px-5 py-16 min-[1200px]:px-20 sm:py-24">
          <h1 className="max-w-4xl text-[clamp(2.6rem,6.5vw,5.75rem)] font-normal leading-[1.05] tracking-tight">How much does MVP development cost?</h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted">The cost of an MVP depends on the first release you actually need to build: the user workflows, platforms, integrations and delivery effort. A product estimate should start with those requirements, not an arbitrary price per screen or a fixed price for every startup.</p>
          <p className="mt-4 text-sm text-muted">A practical guide by the Crash Devils product development team.</p>
          <Link className="mt-8 inline-flex bg-orange px-6 py-3 font-medium text-black hover:brightness-110" href="/mvp-calculator">Estimate my MVP in euros</Link>
        </div>
      </section>
      <article className="mx-auto max-w-[1000px] px-5 py-14 sm:px-8 sm:py-20">
        <section className="mb-14">
          <h2 className="text-3xl tracking-tight sm:text-4xl">What affects the price?</h2>
          <dl className="mt-8 divide-y divide-white/10 border-y border-white/10">{factors.map(([name, text]) => <div key={name} className="grid gap-3 py-6 sm:grid-cols-[1fr_2fr]"><dt className="text-lg text-offwhite">{name}</dt><dd className="leading-relaxed text-muted">{text}</dd></div>)}</dl>
        </section>
        <section className="mb-14">
          <h2 className="text-3xl tracking-tight sm:text-4xl">Three examples of a focused first release</h2>
          <p className="mt-4 leading-relaxed text-muted">These are illustrative product scopes, not fixed packages or quotes. Essential functionality depends on the specific business and users.</p>
          <div className="mt-7 grid gap-4">{examples.map(item => <article key={item.title} className="border border-white/10 bg-card p-6 sm:p-8"><h3 className="text-xl">{item.title}</h3><dl className="mt-5 grid gap-4 sm:grid-cols-2"><div><dt className="text-sm font-medium text-orange">Possible first release</dt><dd className="mt-2 leading-relaxed text-muted">{item.core}</dd></div><div><dt className="text-sm font-medium">Possible later release</dt><dd className="mt-2 leading-relaxed text-muted">{item.later}</dd></div></dl><Link href={item.href} className="mt-5 inline-block text-sm underline decoration-orange underline-offset-4 hover:text-orange">{item.label} ↗</Link></article>)}</div>
        </section>
        <section className="mb-14">
          <h2 className="text-3xl tracking-tight sm:text-4xl">How to reduce the budget without damaging the product</h2>
          <p className="mt-5 leading-relaxed text-muted">Begin with the full set of requirements. Identify the main user journey and anything it relies on. Then decide which optional features, integrations or discovery activities can move to a later release. Preserve essential security, code quality, testing and the ability to complete that core journey.</p>
          <p className="mt-4 leading-relaxed text-muted">For example, a marketplace could begin with one service category and one booking workflow instead of a complex recommendation engine. That is a scope decision, not a promise to deliver the same product for less money.</p>
        </section>
        <section className="mb-14">
          <h2 className="text-3xl tracking-tight sm:text-4xl">How the Crash Devils estimator works</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-6 leading-relaxed text-muted">
            <li>Describe your idea or upload a requirements document.</li>
            <li>Answer relevant questions and get a product-level breakdown with an indicative starting price in euros.</li>
            <li>If the estimate exceeds your budget, explore a smaller release and review which features would move to a later phase.</li>
            <li>Discuss the requirements with an engineering team to confirm scope, timeline, pricing and exclusions.</li>
          </ol>
          <p className="mt-6 border-l-2 border-orange pl-4 text-sm leading-relaxed text-muted">The estimate is preliminary, not a binding quotation. Actual price and timing depend on the confirmed requirements, dependencies, and technical review. No email is required to see the estimate. Do not upload secrets or sensitive personal data.</p>
          <div className="mt-6 flex flex-wrap gap-5"><Link href="/mvp-calculator" className="bg-orange px-6 py-3 font-medium text-black hover:brightness-110">Calculate your MVP</Link><Link href="/mvp-development" className="self-center text-sm underline underline-offset-4 hover:text-orange">Our MVP development service</Link></div>
        </section>
        <section>
          <h2 className="text-3xl tracking-tight sm:text-4xl">What should I ask a development partner before signing?</h2>
          <ul className="mt-5 list-disc space-y-3 pl-6 leading-relaxed text-muted">
            <li>Which product workflows, integrations and platforms are included?</li>
            <li>How will we validate the release, handle changes and agree on acceptance criteria?</li>
            <li>Which deployment, hosting, support and third-party costs are excluded?</li>
            <li>What happens to the source code, documentation and ongoing development after launch?</li>
          </ul>
          <p className="mt-5 leading-relaxed text-muted">Review <Link href="/cases" className="underline underline-offset-4 hover:text-orange">the team’s relevant product experience</Link> before agreeing on the project.</p>
        </section>
      </article>
      <ProjectCTA/>
    </main>
  );
}
