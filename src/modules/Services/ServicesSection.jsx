import Link from "next/link";
import { SERVICES, servicePath } from "./catalog";

export default function ServicesSection({ heading = "What we build", showOverview = true }) {
  return (
    <section id="services" className="mx-auto w-full max-w-[1440px] px-5 py-16 min-[1200px]:px-20">
      <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
        <h2 className="max-w-3xl text-4xl font-normal tracking-tight sm:text-5xl">{heading}</h2>
        {showOverview && <Link href="/services" className="border-b border-orange pb-1 text-sm hover:text-orange">All services <span aria-hidden="true">↗</span></Link>}
      </div>
      <div className="grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map(service => (
          <Link key={service.slug} href={servicePath(service)} className="group flex min-w-0 flex-col justify-between gap-8 bg-card p-6 transition-colors hover:bg-charcoal sm:p-8">
            <div><h3 className="text-2xl font-normal tracking-tight group-hover:text-orange">{service.name}</h3>
              <p className="mt-4 leading-relaxed text-muted">{service.summary}</p></div>
            <span className="text-sm text-offwhite">Explore service <span aria-hidden="true" className="ml-1 text-orange">↗</span></span>
          </Link>
        ))}
        <div className="flex flex-col justify-between gap-8 bg-[radial-gradient(ellipse_at_100%_0%,#713014,#1a1a1d_75%)] p-6 sm:p-8">
          <div><h3 className="text-2xl tracking-tight">What will your idea cost?</h3>
          <p className="mt-4 leading-relaxed text-muted">Get a preliminary scope and starting price, then adjust the features to fit your budget.</p></div>
          <Link href="/mvp-calculator" className="w-fit bg-orange px-5 py-3 text-sm font-medium text-black hover:brightness-110">Estimate your MVP</Link>
        </div>
      </div>
    </section>
  );
}
