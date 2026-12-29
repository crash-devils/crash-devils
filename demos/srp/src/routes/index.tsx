import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import conferenceImg from "@/assets/conference-hall.jpg";
import educationImg from "@/assets/education.jpg";
import heroImg from "@/assets/hero-lab.jpg";
import instrumentsImg from "@/assets/instruments.jpg";
import { AccessBadge, Chip, DemoNote, EmptyState } from "@/components/site/primitives";
import { SiteShell } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/button";
import { fmtDate } from "@/lib/demo/logic";
import { useDemo } from "@/lib/demo/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SRP — Digital Platform Concept" },
      {
        name: "description",
        content:
          "Advancing radiation protection. Supporting the profession. An independent design concept by Crashdevils — demonstration only.",
      },
      { property: "og:title", content: "SRP — Digital Platform Concept" },
      {
        property: "og:description",
        content: "Independent design concept by Crashdevils — demonstration only.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const pathway =
  "group relative flex min-h-48 flex-col justify-between border-t border-foreground bg-card p-6 transition-colors hover:bg-brand-soft";

function PathwayBody({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <>
      <span className="eyebrow text-muted-foreground">{n}</span>
      <span>
        <span className="flex items-center justify-between gap-3 font-display text-2xl">
          {title}
          <ArrowRight
            className="size-5 shrink-0 transition-transform group-hover:translate-x-1"
            aria-hidden="true"
          />
        </span>
        <span className="mt-2 block text-sm leading-relaxed text-muted-foreground">{text}</span>
      </span>
    </>
  );
}

function Home() {
  const { state } = useDemo();
  const news = state.news.filter((n) => n.published).slice(0, 3);

  return (
    <SiteShell>
      {/* Hero */}
      <section className="border-b border-foreground">
        <div className="shell grid gap-10 py-12 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="animate-rise lg:col-span-7 lg:self-center">
            <p className="eyebrow text-teal">A concept for a UK learned society and professional body</p>
            <h1 className="mt-6 font-display text-[2.6rem] leading-[1.02] text-balance sm:text-6xl xl:text-7xl">
              Advancing radiation protection.{" "}
              <em className="relative whitespace-nowrap not-italic">
                <span className="absolute inset-x-0 bottom-1 -z-10 h-3 bg-brand sm:h-4" aria-hidden="true" />
                Supporting
              </em>{" "}
              the profession.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              One connected place to join, register professionally, record CPD, find trusted
              resources and book events — shown here as a working, clickable concept.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 px-6 text-base">
                <Link to="/apply" search={{ flow: "membership" }}>
                  Join SRP
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 border-foreground px-6 text-base">
                <Link to="/mysrp">Explore the MySRP demo</Link>
              </Button>
            </div>
          </div>
          <figure className="animate-rise lg:col-span-5 [animation-delay:120ms]">
            <img
              src={heroImg}
              alt="A radiation protection professional reading a handheld survey meter at a laboratory bench"
              width={1152}
              height={1440}
              fetchPriority="high"
              className="aspect-[4/5] max-h-[38rem] w-full object-cover"
            />
            <figcaption className="eyebrow mt-2 text-muted-foreground">
              Illustrative image generated for this concept
            </figcaption>
          </figure>
        </div>
        <dl className="shell grid border-t border-border sm:grid-cols-3">
          <div className="border-b border-border py-6 sm:border-r sm:border-b-0 sm:pr-6">
            <dt className="eyebrow text-muted-foreground">Membership</dt>
            <dd className="mt-2 font-display text-4xl">2,000+</dd>
            <dd className="text-sm text-muted-foreground">members, as stated in the tender</dd>
          </div>
          <div className="border-b border-border py-6 sm:border-r sm:border-b-0 sm:px-6">
            <dt className="eyebrow text-muted-foreground">Annual Conference</dt>
            <dd className="mt-2 font-display text-4xl">11–13 May 2027</dd>
            <dd className="text-sm text-muted-foreground">Bournemouth International Centre</dd>
          </div>
          <div className="py-6 sm:pl-6">
            <dt className="eyebrow text-muted-foreground">Professional registration</dt>
            <dd className="mt-2 font-display text-4xl">3 awards</dd>
            <dd className="text-sm text-muted-foreground">CRadP · IRadP · TechRadP</dd>
          </div>
        </dl>
      </section>

      {/* Pathways */}
      <section aria-labelledby="pathways" className="shell py-16 lg:py-24">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-teal">Start here</p>
            <h2 id="pathways" className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
              Six purposeful pathways
            </h2>
            <p className="mt-4 text-muted-foreground">
              Each route leads to a working part of the demonstration, not a placeholder page.
            </p>
          </div>
          <div className="grid gap-x-6 gap-y-0 sm:grid-cols-2 lg:col-span-8">
            <Link to="/apply" search={{ flow: "membership" }} className={pathway}>
              <PathwayBody n="01" title="Join SRP" text="Choose a membership category and work through a sample application." />
            </Link>
            <Link to="/mysrp" className={pathway}>
              <PathwayBody n="02" title="MySRP demo" text="A member area with profile, CPD record, declaration and certificates." />
            </Link>
            <Link to="/apply" search={{ flow: "registration" }} className={pathway}>
              <PathwayBody n="03" title="Professional registration" text="A separate workflow for CRadP, IRadP and TechRadP applications." />
            </Link>
            <Link to="/resources" className={pathway}>
              <PathwayBody n="04" title="Resources" text="Search sample documents by name, keyword, date and access scope." />
            </Link>
            <Link to="/conference" className={pathway}>
              <PathwayBody n="05" title="Events" text="The Annual Conference 2027 microsite with booking and abstracts." />
            </Link>
            <Link to="/resources" search={{ cat: "Public education" }} className={pathway}>
              <PathwayBody n="06" title="Public education" text="Plain-language material for schools and the public, open to all." />
            </Link>
          </div>
        </div>
      </section>

      {/* Conference feature */}
      <section aria-labelledby="conf-feature" className="on-dark bg-ink text-ink-foreground">
        <div className="shell grid gap-10 py-16 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-5 lg:self-center">
            <p className="eyebrow text-brand">Annual Conference 2027</p>
            <h2 id="conf-feature" className="mt-4 font-display text-4xl leading-tight sm:text-5xl">
              11–13 May 2027, Bournemouth International Centre
            </h2>
            <p className="mt-4 text-ink-muted">
              The concept microsite shows the programme, abstract submission, ticketing with VAT,
              group booking and the route from attendance to certificate. Prices and sessions are
              illustrative.
            </p>
            <Button asChild size="lg" className="mt-8 h-12 bg-brand px-6 text-base text-brand-foreground hover:bg-brand/85">
              <Link to="/conference">
                Visit the conference microsite
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <img
            src={conferenceImg}
            alt="An audience seated in a conference auditorium facing a lit stage"
            width={1792}
            height={1008}
            loading="lazy"
            className="aspect-video w-full object-cover lg:col-span-7"
          />
        </div>
      </section>

      {/* News and events */}
      <section aria-labelledby="news" className="shell py-16 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-foreground pb-4">
              <h2 id="news" className="font-display text-4xl">News</h2>
              <Chip className="border-brand bg-brand-soft">Sample items — illustrative content</Chip>
            </div>
            {news.length === 0 ? (
              <div className="mt-6">
                <EmptyState title="No published news">
                  Publish a sample item from the admin workspace content editor to see it here.
                </EmptyState>
              </div>
            ) : (
              <ul>
                {news.map((n) => (
                  <li key={n.id} className="grid gap-2 border-b border-border py-6 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
                    <div>
                      <p className="eyebrow text-teal">{n.tag}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{fmtDate(n.date)}</p>
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-display text-2xl leading-snug">{n.title}</h3>
                      <p className="mt-2 text-muted-foreground">{n.summary}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-sm text-muted-foreground">
              These items are managed in the{" "}
              <Link to="/admin" search={{ tab: "content" }} className="font-medium text-foreground underline underline-offset-4">
                admin content editor
              </Link>
              ; edits appear here immediately.
            </p>
          </div>
          <aside aria-labelledby="events" className="lg:col-span-4">
            <h2 id="events" className="border-b border-foreground pb-4 font-display text-4xl">Events</h2>
            <Link to="/conference" className="group mt-6 block border border-foreground bg-brand p-6 text-brand-foreground">
              <p className="eyebrow">11–13 May 2027</p>
              <p className="mt-2 font-display text-2xl leading-snug">SRP Annual Conference 2027</p>
              <p className="mt-1 text-sm">Bournemouth International Centre</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold group-hover:underline">
                Programme and booking demo <ArrowUpRight className="size-4" aria-hidden="true" />
              </span>
            </Link>
            <DemoNote className="mt-4">
              Only the Annual Conference is listed, because its date and venue are confirmed. Other
              events would appear here from the same template.
            </DemoNote>
          </aside>
        </div>
      </section>

      {/* Resource pathways */}
      <section aria-labelledby="res-paths" className="border-y border-border bg-secondary">
        <div className="shell py-16 lg:py-20">
          <p className="eyebrow text-teal">Resource library</p>
          <h2 id="res-paths" className="mt-3 max-w-2xl font-display text-4xl leading-tight sm:text-5xl">
            The right material for each audience
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <Link to="/resources" search={{ access: "public" }} className="group flex flex-col bg-card">
              <img src={educationImg} alt="An educator showing a cloud chamber demonstration to two students" width={1472} height={1104} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <span className="flex flex-1 flex-col gap-2 border-t-4 border-brand p-6">
                <AccessBadge access="public" />
                <span className="font-display text-2xl group-hover:underline">For the public and schools</span>
                <span className="text-sm text-muted-foreground">Leaflets, fact sheets and classroom material open to everyone.</span>
              </span>
            </Link>
            <Link to="/resources" search={{ access: "members" }} className="group flex flex-col bg-card">
              <img src={instrumentsImg} alt="A survey meter, personal dosimeter, notebook and lab coat arranged on a table" width={1536} height={1024} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <span className="flex flex-1 flex-col gap-2 border-t-4 border-teal p-6">
                <AccessBadge access="members" />
                <span className="font-display text-2xl group-hover:underline">For members</span>
                <span className="text-sm text-muted-foreground">Guidance notes, journal content and CPD templates, listed for the simulated Member role.</span>
              </span>
            </Link>
            <Link to="/resources" search={{ access: "committee" }} className="group flex flex-col bg-card">
              <span className="on-dark flex aspect-[4/3] w-full flex-col justify-between bg-ink p-6 text-ink-foreground">
                <span className="eyebrow text-brand">Restricted listing</span>
                <span className="font-display text-3xl leading-tight">Papers, minutes and plans in one governed place.</span>
              </span>
              <span className="flex flex-1 flex-col gap-2 border-t-4 border-foreground p-6">
                <AccessBadge access="committee" />
                <span className="font-display text-2xl group-hover:underline">For committees</span>
                <span className="text-sm text-muted-foreground">Committee papers appear only when the simulated Committee or Administrator role is selected.</span>
              </span>
            </Link>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
