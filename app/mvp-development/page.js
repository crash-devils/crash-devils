import Image from "next/image";
import Link from "next/link";

const title = "Rapid MVP Development for Startups and Businesses";
const description =
  "Turn your idea into a focused web, mobile or AI-powered MVP. Crash Devils helps you define scope, estimate the work, design, build, test and launch your product.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/mvp-development" },
  openGraph: {
    title: `${title} | Crash Devils`,
    description,
    url: "/mvp-development",
    type: "website",
    siteName: "Crash Devils",
  },
  twitter: { card: "summary_large_image", title, description },
};

const offerings = [
  {
    title: "Prototype & validation",
    description: "Define the core user journey and create an interactive prototype when it helps validate an idea before committing to a build.",
  },
  {
    title: "Rapid MVP",
    description: "Build a focused, working first release with the essential web or mobile features, integrations, testing and deployment.",
  },
  {
    title: "Product launch & growth",
    description: "Expand the product as customer feedback and business needs become clearer. Plan the next releases instead of building everything at once.",
  },
];

const stages = [
  { title: "Define the outcome", text: "Identify the target users, the problem to solve and the smallest useful release." },
  { title: "Agree on scope", text: "Prioritize product features, document assumptions and estimate effort, cost and timing." },
  { title: "Design & build", text: "Implement the agreed product flows with practical architecture and regular working demos." },
  { title: "Test & launch", text: "Check critical workflows, security and deployment. Agree on handover and the plan for the next version." },
];

const questions = [
  { q: "How much does an MVP cost?", a: "It depends on the number of platforms, user roles, workflows, integrations and the quality of the existing requirements. We start with an indicative estimate and confirm the scope and price after discovery." },
  { q: "How quickly can you launch an MVP?", a: "A focused MVP can often be planned and built in weeks. We confirm an achievable delivery schedule once the scope, dependencies and technical risks are understood." },
  { q: "What if my budget is lower than the estimate?", a: "We can prioritize one core workflow, simplify nonessential features, reduce optional discovery work and move other capabilities into a later release. We do not reduce essential testing or security to fit a budget." },
  { q: "Can you work with an existing prototype?", a: "Yes. Share your prototype, brief, designs or current application. We review what can be reused before agreeing on the development plan." },
  { q: "Can you continue developing the product after launch?", a: "Yes. We can plan follow-up releases, provide maintenance and implement new features based on user feedback and your business goals." },
];

const structuredData = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Rapid MVP Development",
  serviceType: "Software product development",
  url: "https://crashdevils.com/mvp-development",
  description,
  provider: {
    "@type": "Organization",
    name: "Crash Devils",
    url: "https://crashdevils.com/",
  },
};

export default function MVPDevelopmentPage() {
  return (
    <main className="min-h-screen bg-[#010004] text-offwhite">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <section className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(ellipse_at_75%_5%,rgba(188,74,19,0.5),transparent_58%)]">
        <div className="mx-auto max-w-[1440px] px-5 min-[1200px]:px-20">
          <header className="flex flex-wrap items-center justify-between gap-5 py-8">
            <Link href="/" aria-label="Crash Devils home">
              <Image src="/assets/logoWithText.svg" alt="Crash Devils" width={171} height={30} priority className="h-auto w-[145px] sm:w-[171px]" />
            </Link>
            <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-4 font-mono text-xs uppercase text-offwhite sm:gap-8">
              <Link href="/services" className="hover:text-orange">/ Services</Link>
              <Link href="/cases" className="hover:text-orange">/ Cases</Link>
              <Link href="/#contact" className="hover:text-orange">/ Contact</Link>
            </nav>
          </header>
          <div className="max-w-[980px] py-20 sm:py-28 lg:py-36">
            <p className="mb-5 w-fit border-l-2 border-orange bg-white/5 px-3 py-1 font-mono text-xs uppercase tracking-widest">Rapid product development</p>
            <h1 className="max-w-[900px] text-[clamp(2.6rem,6.7vw,5.75rem)] font-normal leading-[1.03] tracking-[-0.045em]">
              Build your MVP.<br />Get to market faster.
            </h1>
            <p className="mt-7 max-w-[640px] text-lg leading-relaxed text-muted sm:text-xl">
              Turn an idea into a working product for real users. Focus on the features that prove your business, agree on the scope, and launch without unnecessary development.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-5">
              <Link href="/mvp-calculator" className="inline-flex min-h-12 items-center bg-orange px-6 py-3 font-medium text-[#101010] transition-colors hover:bg-[#ff8535]">Estimate my MVP</Link>
              <Link href="/cases" className="border-b border-white/40 py-2 text-sm transition-colors hover:border-orange hover:text-orange">View our work</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 py-20 min-[1200px]:px-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="max-w-2xl text-3xl font-normal tracking-tight sm:text-5xl">The right starting point for your product.</h2>
          <p className="max-w-[330px] text-muted">From exploring an idea to a product ready for its first customers and beyond.</p>
        </div>
        <div className="grid gap-px border border-white/10 bg-white/10 md:grid-cols-3">
          {offerings.map((item) => (
            <article key={item.title} className="bg-[#1a1a1d] p-6 sm:p-8">
              <h3 className="mb-4 text-2xl font-normal">{item.title}</h3>
              <p className="leading-relaxed text-muted">{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#100c0b]">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-16 min-[1200px]:px-20 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="max-w-[420px] text-3xl font-normal tracking-tight sm:text-5xl">A clear path from idea to release.</h2>
            <p className="mt-5 max-w-[380px] leading-relaxed text-muted">We keep discovery proportionate to the project. Every release starts with clear requirements, an agreed estimate and a working core product.</p>
          </div>
          <ol className="divide-y divide-white/10 border-y border-white/10">
            {stages.map((stage, index) => (
              <li key={stage.title} className="grid grid-cols-[44px_1fr] gap-4 py-6 sm:grid-cols-[72px_1fr]">
                <span className="font-mono text-sm text-orange">/ {String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="text-xl">{stage.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{stage.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-10 px-5 py-20 min-[1200px]:px-20 lg:grid-cols-[0.8fr_1.2fr]">
        <div><h2 className="text-3xl font-normal tracking-tight sm:text-5xl">MVP development FAQ</h2></div>
        <div className="divide-y divide-white/10 border-y border-white/10">
          {questions.map(({ q, a }) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none justify-between gap-4 text-lg marker:content-none focus-visible:outline focus-visible:outline-orange [&::-webkit-details-marker]:hidden">
                {q}<span className="text-orange group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="mt-4 max-w-[680px] leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="border-t border-white/10 bg-[radial-gradient(ellipse_at_50%_100%,rgba(188,74,19,0.32),transparent_70%)] px-5 py-20 text-center">
        <h2 className="text-4xl font-normal tracking-tight sm:text-6xl">What do you want to build?</h2>
        <p className="mx-auto mt-5 max-w-[500px] leading-relaxed text-muted">Tell us about your idea, and we will help you find a practical first release.</p>
        <Link href="/#contact" className="mt-8 inline-flex min-h-12 items-center bg-orange px-6 py-3 font-medium text-[#101010] hover:bg-[#ff8535]">Talk to our team</Link>
      </section>
      <footer className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-5 border-t border-white/10 px-5 py-6 text-sm text-muted min-[1200px]:px-20">
        <Link href="/" className="text-offwhite">Crash Devils</Link>
        <a href="mailto:info@crashdevils.com" className="hover:text-orange">info@crashdevils.com</a>
      </footer>
    </main>
  );
}
