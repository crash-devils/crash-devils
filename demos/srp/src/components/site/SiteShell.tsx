import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu, UserRound } from "lucide-react";
import { useState, type ReactNode } from "react";

import { ConceptDisclaimer } from "@/components/demo/DemoBanner";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn("inline-flex items-baseline gap-2", className)} aria-label="SRP concept home">
      <span className="bg-brand px-2 py-0.5 font-display text-2xl leading-tight font-semibold text-brand-foreground">
        SRP
      </span>
      <span className="eyebrow">concept</span>
    </Link>
  );
}

const navLink =
  "border-b-2 border-transparent py-1 text-[0.9375rem] font-medium hover:border-foreground";
const active = { className: "border-foreground!" };

function NavLinks({ onNavigate, className }: { onNavigate?: () => void; className: string }) {
  const p = onNavigate ? { onClick: onNavigate } : {};
  return (
    <>
      <Link to="/apply" search={{ flow: "membership" }} className={className} activeProps={active} {...p}>
        Join SRP
      </Link>
      <Link to="/apply" search={{ flow: "registration" }} className={className} activeProps={active} {...p}>
        Professional registration
      </Link>
      <Link to="/resources" className={className} activeProps={active} activeOptions={{ includeSearch: false }} {...p}>
        Resources
      </Link>
      <Link to="/conference" className={className} activeProps={active} activeOptions={{ includeSearch: false }} {...p}>
        Events
      </Link>
      <Link to="/rpc" className={className} activeProps={active} {...p}>
        RPC register
      </Link>
    </>
  );
}

function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <header className="border-b border-foreground bg-background">
      <div className="shell flex h-16 items-center justify-between gap-4 lg:h-20">
        <Wordmark />
        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          <NavLinks className={navLink} />
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild className="h-10 bg-brand px-3 text-brand-foreground hover:bg-brand/85 sm:px-4">
            <Link to="/mysrp">
              <UserRound aria-hidden="true" />
              MySRP<span className="hidden sm:inline">&nbsp;demo</span>
            </Link>
          </Button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" className="h-10 border-foreground lg:hidden" aria-label="Open menu">
                <Menu aria-hidden="true" />
                Menu
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(22rem,100vw)] overflow-y-auto">
              <SheetHeader>
                <SheetTitle className="font-display text-2xl">Menu</SheetTitle>
                <SheetDescription>SRP concept navigation</SheetDescription>
              </SheetHeader>
              <div className="px-4 pb-8">
                <Link
                  to="/mysrp"
                  onClick={close}
                  className="flex items-center justify-between bg-brand px-4 py-4 font-semibold text-brand-foreground"
                >
                  <span className="flex items-center gap-2">
                    <UserRound className="size-5" aria-hidden="true" />
                    MySRP demo member area
                  </span>
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
                <nav aria-label="Mobile primary" className="mt-4 flex flex-col">
                  <NavLinks
                    onNavigate={close}
                    className="border-b border-border py-3.5 font-display text-xl hover:bg-accent"
                  />
                  <Link to="/admin" onClick={close} className="border-b border-border py-3.5 text-sm font-medium hover:bg-accent">
                    Admin workspace (simulated)
                  </Link>
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const l = "underline-offset-4 hover:underline";
  return (
    <footer className="on-dark mt-24 bg-ink text-ink-foreground">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-3xl">
            <span className="bg-brand px-2 text-brand-foreground">SRP</span> concept
          </p>
          <ConceptDisclaimer className="mt-5 max-w-xl text-sm leading-relaxed text-ink-muted" />
        </div>
        <nav aria-label="Footer sections" className="flex flex-col gap-2 text-sm">
          <p className="eyebrow mb-2 text-ink-muted">Concept sections</p>
          <Link to="/" className={l}>Home</Link>
          <Link to="/apply" className={l}>Application centre</Link>
          <Link to="/mysrp" className={l}>MySRP demo</Link>
          <Link to="/resources" className={l}>Resource library</Link>
          <Link to="/conference" className={l}>Annual Conference 2027</Link>
          <Link to="/admin" className={l}>Admin workspace</Link>
          <Link to="/rpc" className={l}>Radiation Protection Council</Link>
        </nav>
        <div className="flex flex-col gap-2 text-sm">
          <p className="eyebrow mb-2 text-ink-muted">Official websites</p>
          <a href="https://srp-uk.org/" target="_blank" rel="noopener noreferrer nofollow" className={l}>
            srp-uk.org<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a href="https://ukrpc.org.uk/" target="_blank" rel="noopener noreferrer nofollow" className={l}>
            ukrpc.org.uk<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <p className="mt-4 text-xs text-ink-muted">
            Photography on this site is original illustrative imagery generated for the concept.
          </p>
        </div>
      </div>
    </footer>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

export function PageIntro({
  eyebrow,
  title,
  children,
  aside,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <section className="border-b border-border">
      <div className="shell grid gap-8 py-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:py-16">
        <div className="animate-rise">
          <p className="eyebrow text-teal">{eyebrow}</p>
          <h1 className="mt-4 font-display text-4xl leading-[1.05] text-balance sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <div className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{children}</div>
        </div>
        {aside ? <div className="min-w-0 self-end">{aside}</div> : null}
      </div>
    </section>
  );
}
