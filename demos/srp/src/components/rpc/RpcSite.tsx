import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Search, TriangleAlert } from "lucide-react";
import { useState, type FormEvent } from "react";

import registerImg from "@/assets/register-detail.jpg";
import { ConceptDisclaimer } from "@/components/demo/DemoBanner";
import { Chip, EmptyState, Pick } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { searchRegistry } from "@/lib/demo/logic";
import { REGISTRATION_AWARDS, REGISTRY, REGISTRY_BODIES } from "@/lib/demo/seed";

const official = (
  <a href="https://ukrpc.org.uk/" target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 font-semibold underline underline-offset-4">
    ukrpc.org.uk
    <ArrowUpRight className="size-4" aria-hidden="true" />
    <span className="sr-only">(opens in a new tab)</span>
  </a>
);

export function RpcSite() {
  const [form, setForm] = useState({ surname: "", body: "", award: "" });
  const [applied, setApplied] = useState(form);
  const results = searchRegistry(REGISTRY, applied.surname, applied.body, applied.award);
  const filtered = Boolean(applied.surname || applied.body || applied.award);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setApplied(form);
  };
  const clear = () => {
    const blank = { surname: "", body: "", award: "" };
    setForm(blank);
    setApplied(blank);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <header className="on-dark bg-teal-deep text-teal-foreground">
        <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-5">
          <Link to="/rpc" className="flex items-center gap-3" aria-label="RPC concept subsite">
            <span className="flex size-11 items-center justify-center rounded-full border-2 border-brand font-display text-sm font-semibold tracking-wider text-brand">RPC</span>
            <span className="leading-tight">
              <span className="block font-display text-xl italic">Radiation Protection Council</span>
              <span className="eyebrow opacity-80">concept subsite · not official</span>
            </span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline">
            <ArrowLeft className="size-4" aria-hidden="true" /> SRP concept home
          </Link>
        </div>
      </header>

      <main id="main" className="flex-1">
        <section className="on-dark bg-teal text-teal-foreground">
          <div className="shell grid gap-10 py-14 lg:grid-cols-12 lg:py-20">
            <div className="animate-rise lg:col-span-7 lg:self-center">
              <p className="eyebrow text-brand">Professional registration</p>
              <h1 className="mt-5 font-display text-5xl leading-[1.04] text-balance sm:text-6xl">
                A public register, <em>clearly</em> searchable.
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed opacity-90">
                This subsite shows how a register of CRadP, IRadP and TechRadP registrants could sit
                alongside the main site with its own identity, sharing one platform.
              </p>
            </div>
            <img src={registerImg} alt="A sunlit corridor with deep teal wall panels leading to a reading desk" width={1536} height={1024} fetchPriority="high" className="aspect-[3/2] w-full object-cover lg:col-span-5" />
          </div>
        </section>

        <div className="shell py-10 lg:py-14">
          <div role="note" className="flex items-start gap-3 border-2 border-foreground bg-brand p-4 text-brand-foreground sm:p-5">
            <TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <p className="min-w-0">
              <strong>This is not the official register.</strong> Every entry below is fictional and
              no real professional is listed. For the official Radiation Protection Council website,
              visit {official}.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {REGISTRATION_AWARDS.map((a) => (
              <div key={a.id} className="border-t-4 border-teal bg-card p-5">
                <p className="font-display text-3xl">{a.id}</p>
                <p className="mt-1 text-sm text-muted-foreground">{a.name}</p>
              </div>
            ))}
          </div>

          <section aria-labelledby="reg-search" className="mt-12">
            <h2 id="reg-search" className="font-display text-3xl sm:text-4xl">Search the fictional register</h2>
            <form onSubmit={submit} className="mt-6 grid gap-4 border border-teal bg-teal-soft p-5 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-end">
              <div className="space-y-1.5">
                <Label htmlFor="reg-surname">Surname</Label>
                <Input id="reg-surname" value={form.surname} onChange={(e) => setForm({ ...form, surname: e.target.value })} placeholder="e.g. Testwell" className="bg-card" autoComplete="off" />
              </div>
              <Pick id="reg-body" label="Professional body" value={form.body} onChange={(v) => setForm({ ...form, body: v })} options={[{ value: "", label: "Any body" }, ...REGISTRY_BODIES.map((b) => ({ value: b, label: b }))]} />
              <Pick id="reg-award" label="Award" value={form.award} onChange={(v) => setForm({ ...form, award: v })} options={[{ value: "", label: "Any award" }, ...REGISTRATION_AWARDS.map((a) => ({ value: a.id, label: a.id }))]} />
              <div className="flex gap-2">
                <Button type="submit" className="h-9 bg-teal-deep text-teal-foreground hover:bg-teal">
                  <Search aria-hidden="true" /> Search
                </Button>
                <Button type="button" variant="outline" className="h-9 border-foreground bg-card" onClick={clear}>Clear</Button>
              </div>
            </form>

            <p className="mt-6 font-medium" aria-live="polite">
              {results.length} fictional {results.length === 1 ? "entry" : "entries"}
              {filtered ? " match your search" : " in the sample register"}
            </p>

            {results.length === 0 ? (
              <div className="mt-4">
                <EmptyState title="No fictional entries match" action={<Button variant="outline" className="border-foreground" onClick={clear}>Clear search</Button>}>
                  Try part of a sample surname such as "Sample" or "Test", or widen the body and award filters.
                </EmptyState>
              </div>
            ) : (
              <ul className="mt-4 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-1">
                {results.map((e) => (
                  <li key={e.id} className="grid gap-2 bg-card p-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_6rem_8rem_auto] lg:items-center lg:gap-4">
                    <span className="font-display text-xl">
                      {e.surname}, {e.initials}
                    </span>
                    <span className="text-sm text-muted-foreground">{e.body}</span>
                    <span><Chip className="border-teal/30 bg-teal-soft text-teal-deep">{e.award}</Chip></span>
                    <span className="text-sm text-muted-foreground">Since {e.since} (sample)</span>
                    <span className="font-mono text-xs text-muted-foreground">{e.id}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <p className="mt-10 text-sm text-muted-foreground">
            Applications for these awards are demonstrated in the{" "}
            <Link to="/apply" search={{ flow: "registration" }} className="font-medium text-foreground underline underline-offset-4">SRP concept application centre</Link>.
          </p>
        </div>
      </main>

      <footer className="on-dark bg-teal-deep text-teal-foreground">
        <div className="shell flex flex-col gap-4 py-10 text-sm md:flex-row md:items-start md:justify-between">
          <ConceptDisclaimer className="max-w-2xl opacity-85" />
          <p className="shrink-0">Official website: {official}</p>
        </div>
      </footer>
    </div>
  );
}
