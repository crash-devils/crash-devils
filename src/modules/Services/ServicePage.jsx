import Image from "next/image";
import Link from "next/link";
import { CASES } from "@/modules/CasesPage/constants";
import ServicesSection from "./ServicesSection";
import { servicePath } from "./catalog";

export function ServiceHeader() {
  return (
    <header className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-4 px-5 py-7 min-[1200px]:px-20">
      <Link href="/" aria-label="Crash Devils home"><Image src="/assets/logoWithText.svg" alt="Crash Devils" width={171} height={30} priority className="h-auto w-[140px] sm:w-[171px]" /></Link>
      <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-4 font-mono text-xs uppercase sm:gap-8">
        <Link href="/services" className="hover:text-orange">Services</Link>
        <Link href="/cases" className="hover:text-orange">Cases</Link>
        <Link href="/#contact" className="hover:text-orange">Contact</Link>
      </nav>
    </header>
  );
}

export function ProjectCTA() {
  return <section className="border-t border-white/10 bg-[radial-gradient(ellipse_at_50%_100%,rgba(188,74,19,0.32),transparent_70%)] px-5 py-20 text-center">
    <h2 className="text-4xl font-normal tracking-tight sm:text-5xl">Let's talk about your product.</h2>
    <p className="mx-auto mt-5 max-w-xl text-muted">Share your requirements. We’ll find a practical scope for your budget and the outcome you want.</p>
    <div className="mt-8 flex flex-wrap justify-center gap-4"><Link className="bg-orange px-6 py-3 font-medium text-black hover:brightness-110" href="/mvp-calculator">Estimate my MVP</Link><Link href="/#contact" className="border border-white/30 px-6 py-3 hover:border-orange">Talk to our team</Link></div>
    <a className="mt-6 inline-block break-all text-sm text-muted hover:text-offwhite" href="mailto:info@crashdevils.com">info@crashdevils.com</a>
  </section>;
}

export function ServicesIndex() {
  return <main className="min-h-screen bg-[#010004] text-offwhite">
    <section className="border-b border-white/10 bg-[radial-gradient(ellipse_at_75%_5%,rgba(188,74,19,0.5),transparent_65%)]">
      <ServiceHeader/>
      <div className="mx-auto max-w-[1440px] px-5 py-20 min-[1200px]:px-20 sm:py-28">
        <h1 className="max-w-4xl text-[clamp(2.7rem,6.5vw,5.75rem)] font-normal leading-[1.05] tracking-tight">Build the product, not the overhead.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">From a focused first release to an existing platform that needs to grow. We agree on the scope, work within your budget and build around what your users need.</p>
      </div>
    </section>
    <ServicesSection heading="Our development services" showOverview={false}/>
    <ProjectCTA/>
  </main>;
}

export default function ServicePage({ service }) {
  const relevantCases = service.cases.map(slug => CASES.find(item => item.slug === slug)).filter(Boolean);
  const schema = { "@context": "https://schema.org", "@type": "Service", name: service.name, description: service.summary, url: "https://crashdevils.com" + servicePath(service), provider: { "@type": "Organization", name: "Crash Devils", url: "https://crashdevils.com" } };
  return <main className="min-h-screen bg-[#010004] text-offwhite">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}/>
    <section className="border-b border-white/10 bg-[radial-gradient(ellipse_at_75%_5%,rgba(188,74,19,0.5),transparent_65%)]">
      <ServiceHeader/>
      <div className="mx-auto max-w-[1440px] px-5 py-20 min-[1200px]:px-20 sm:py-28">
        <p className="mb-5 text-sm text-orange">{service.name}</p>
        <h1 className="max-w-4xl text-[clamp(2.7rem,6.5vw,5.75rem)] font-normal leading-[1.05] tracking-tight">{service.headline}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{service.summary}</p>
        <div className="mt-8 flex flex-wrap items-center gap-5"><Link href="/mvp-calculator" className="bg-orange px-6 py-3 font-medium text-black hover:brightness-110">Estimate my MVP</Link><Link href="/#contact" className="border-b border-white/40 py-2 text-sm hover:border-orange hover:text-orange">Discuss your project</Link></div>
      </div>
    </section>
    <section className="mx-auto max-w-[1440px] px-5 py-16 min-[1200px]:px-20 sm:py-20">
      <h2 className="mb-8 text-3xl tracking-tight sm:text-5xl">What we can deliver</h2>
      <div className="grid gap-px border border-white/10 bg-white/10 md:grid-cols-3">{service.deliverables.map(([title,text])=><article key={title} className="bg-card p-6 sm:p-8"><h3 className="text-2xl">{title}</h3><p className="mt-4 leading-relaxed text-muted">{text}</p></article>)}</div>
    </section>
    <section className="border-y border-white/10 bg-[#100c0b]">
      <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-14 min-[1200px]:px-20 lg:grid-cols-2">
        <h2 className="text-3xl tracking-tight sm:text-5xl">A scope that fits your goals</h2>
        <p className="text-lg leading-relaxed text-muted">{service.scope}</p>
      </div>
    </section>
    <section className="mx-auto max-w-[1440px] px-5 py-16 min-[1200px]:px-20 sm:py-20">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h2 className="text-3xl tracking-tight sm:text-5xl">Relevant work</h2><Link href="/cases" className="border-b border-orange pb-1 text-sm">All cases ↗</Link></div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{relevantCases.map(item => <Link key={item.slug} href={"/cases/"+item.slug} className="group overflow-hidden border border-white/10 bg-card hover:border-orange"><div className="relative aspect-[16/9] overflow-hidden"><Image src={item.image} alt={item.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform group-hover:scale-105" /></div><div className="p-5"><h3 className="text-xl">{item.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted">{item.description}</p></div></Link>)}</div>
    </section>
    <section className="mx-auto grid max-w-[1440px] gap-8 px-5 pb-20 min-[1200px]:px-20 lg:grid-cols-2">
      <h2 className="text-3xl tracking-tight sm:text-5xl">FAQ</h2>
      <div className="divide-y divide-white/10 border-y border-white/10">{service.faq.map(([q,a])=><details key={q} className="group py-5"><summary className="flex cursor-pointer list-none justify-between gap-3 text-lg marker:content-none [&::-webkit-details-marker]:hidden">{q}<span className="text-orange group-open:rotate-45" aria-hidden="true">+</span></summary><p className="mt-3 leading-relaxed text-muted">{a}</p></details>)}</div>
    </section>
    <ProjectCTA/>
  </main>;
}
