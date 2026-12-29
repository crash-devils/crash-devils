import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CalendarDays, Check, MapPin } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import conferenceImg from "@/assets/conference-hall.jpg";
import { ConceptDisclaimer } from "@/components/demo/DemoBanner";
import { SpecimenCertificate } from "@/components/demo/SpecimenCertificate";
import { Chip, DemoNote, EmptyState, FormError, Pick, Stepper } from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { calculateTotals, fmtDate, gbp, GROUP_MIN, VAT_RATE } from "@/lib/demo/logic";
import { ABSTRACT_THEMES, DEMO_MEMBER } from "@/lib/demo/seed";
import { useDemo } from "@/lib/demo/store";
import type { Booking } from "@/lib/demo/types";
import { cn } from "@/lib/utils";

export const CONFERENCE_VIEWS = [
  { id: "overview", label: "Overview" },
  { id: "programme", label: "Programme" },
  { id: "abstracts", label: "Abstracts" },
  { id: "book", label: "Book" },
  { id: "booking", label: "My booking" },
] as const;
export type ConferenceView = (typeof CONFERENCE_VIEWS)[number]["id"];

const TICKETS = [
  { id: "member", label: "Full conference: member", unit: 495 },
  { id: "non", label: "Full conference: non-member", unit: 645 },
  { id: "day", label: "Day delegate", unit: 220 },
  { id: "student", label: "Student or early career", unit: 195 },
];
const EXTRAS = [
  { id: "single", group: "Accommodation", label: "Partner hotel, single room (per night)", unit: 135 },
  { id: "twin", group: "Accommodation", label: "Partner hotel, twin room (per night)", unit: 165 },
  { id: "dinner", group: "Meals", label: "Conference dinner", unit: 65 },
  { id: "lunch", group: "Meals", label: "Lunch package (per day)", unit: 18 },
];

const PROGRAMME: { day: string; date: string; sessions: [string, string, string][] }[] = [
  {
    day: "Day 1",
    date: "Tuesday 11 May 2027",
    sessions: [
      ["09:00", "Registration and exhibition opens", "Foyer"],
      ["10:00", "Opening plenary (example session)", "Main hall"],
      ["11:30", "Parallel sessions A and B (example)", "Rooms 1–2"],
      ["13:00", "Lunch and exhibition", "Exhibition hall"],
      ["14:00", "Practical workshops (example)", "Rooms 1–3"],
      ["16:00", "Poster session (example)", "Exhibition hall"],
    ],
  },
  {
    day: "Day 2",
    date: "Wednesday 12 May 2027",
    sessions: [
      ["09:00", "Invited lecture (example session)", "Main hall"],
      ["10:30", "Parallel sessions C and D (example)", "Rooms 1–2"],
      ["13:00", "Lunch and exhibition", "Exhibition hall"],
      ["14:00", "Early-career forum (example)", "Room 3"],
      ["19:00", "Conference dinner (example)", "Venue to be confirmed"],
    ],
  },
  {
    day: "Day 3",
    date: "Thursday 13 May 2027",
    sessions: [
      ["09:00", "Parallel sessions E and F (example)", "Rooms 1–2"],
      ["11:00", "Panel discussion (example session)", "Main hall"],
      ["12:30", "Closing remarks and awards (example)", "Main hall"],
      ["13:00", "Close", ""],
    ],
  },
];

export function ConferenceSite({ view }: { view: ConferenceView }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="on-dark bg-ink text-ink-foreground">
        <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
          <Link to="/conference" className="flex items-center gap-3" aria-label="Annual Conference 2027 overview">
            <span className="bg-brand px-2 py-1 font-display text-xl leading-none font-semibold text-brand-foreground">AC27</span>
            <span className="leading-tight">
              <span className="block font-display text-lg">Annual Conference 2027</span>
              <span className="eyebrow text-ink-muted">SRP concept microsite</span>
            </span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline">
            <ArrowLeft className="size-4" aria-hidden="true" /> SRP concept home
          </Link>
        </div>
        <nav aria-label="Conference sections" className="shell flex gap-1 overflow-x-auto border-t border-ink-line">
          {CONFERENCE_VIEWS.map((v) => (
            <Link
              key={v.id}
              to="/conference"
              search={{ view: v.id }}
              aria-current={v.id === view ? "page" : undefined}
              className={cn(
                "shrink-0 border-b-4 px-3 py-3 text-sm font-medium whitespace-nowrap",
                v.id === view ? "border-brand text-brand" : "border-transparent hover:border-ink-muted",
              )}
            >
              {v.label}
            </Link>
          ))}
        </nav>
      </header>

      <main id="main" className="flex-1">
        {view === "overview" ? <Overview /> : null}
        {view === "programme" ? <Programme /> : null}
        {view === "abstracts" ? <Abstracts /> : null}
        {view === "book" ? <Book /> : null}
        {view === "booking" ? <MyBooking /> : null}
      </main>

      <footer className="on-dark mt-20 bg-ink text-ink-foreground">
        <div className="shell flex flex-col gap-4 py-10 text-sm md:flex-row md:items-start md:justify-between">
          <ConceptDisclaimer className="max-w-2xl text-ink-muted" />
          <a href="https://srp-uk.org/" target="_blank" rel="noopener noreferrer nofollow" className="shrink-0 underline underline-offset-4">
            Official SRP website<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </footer>
    </div>
  );
}

function Section({ title, eyebrow, children }: { title: string; eyebrow: string; children: ReactNode }) {
  return (
    <div className="shell py-10 lg:py-14">
      <p className="eyebrow text-teal">{eyebrow}</p>
      <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{title}</h1>
      <div className="mt-8">{children}</div>
    </div>
  );
}

function Overview() {
  return (
    <>
      <section className="on-dark relative bg-ink text-ink-foreground">
        <img src={conferenceImg} alt="" width={1792} height={1008} fetchPriority="high" className="absolute inset-0 size-full object-cover opacity-35" />
        <div className="shell relative py-16 sm:py-24 lg:py-32">
          <p className="eyebrow text-brand">Bournemouth · 11–13 May 2027</p>
          <h1 className="mt-5 max-w-4xl animate-rise font-display text-5xl leading-[1.02] text-balance sm:text-7xl">
            Three days for the radiation protection community.
          </h1>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 bg-brand px-6 text-base text-brand-foreground hover:bg-brand/85">
              <Link to="/conference" search={{ view: "book" }}>
                Book a place (simulated) <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 border-ink-foreground bg-transparent px-6 text-base text-ink-foreground hover:bg-ink-foreground hover:text-ink">
              <Link to="/conference" search={{ view: "programme" }}>View the example programme</Link>
            </Button>
          </div>
        </div>
      </section>
      <div className="shell grid gap-px border-x border-b border-border bg-border sm:grid-cols-3">
        {[
          { icon: CalendarDays, k: "Dates", v: "Tuesday 11 – Thursday 13 May 2027", note: "Confirmed" },
          { icon: MapPin, k: "Venue", v: "Bournemouth International Centre", note: "Confirmed" },
          { icon: Check, k: "On this microsite", v: "Programme, abstracts, booking, certificate", note: "Illustrative content" },
        ].map((f) => (
          <div key={f.k} className="bg-card p-6">
            <f.icon className="size-5 text-teal" aria-hidden="true" />
            <p className="eyebrow mt-4 text-muted-foreground">{f.k}</p>
            <p className="mt-1 font-display text-xl leading-snug">{f.v}</p>
            <p className="mt-1 text-sm text-muted-foreground">{f.note}</p>
          </div>
        ))}
      </div>
      <div className="shell grid gap-10 py-14 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl">Location</h2>
          <p className="mt-3 text-muted-foreground">
            The conference takes place at the Bournemouth International Centre, Bournemouth. Travel,
            access and accommodation guidance would be published here by the organisers.
          </p>
          <DemoNote className="mt-5">
            No map is embedded, so this concept makes no third-party requests.
          </DemoNote>
        </div>
        <div>
          <h2 className="font-display text-3xl">A reusable event template</h2>
          <ol className="mt-4 space-y-3">
            {[
              ["programme", "Browse the three-day example programme"],
              ["abstracts", "Submit a sample abstract for review"],
              ["book", "Select tickets, rooms and meals with VAT"],
              ["booking", "Record attendance, give feedback, receive a certificate"],
            ].map(([v, text], i) => (
              <li key={v}>
                <Link to="/conference" search={{ view: v as ConferenceView }} className="group grid grid-cols-[2rem_minmax(0,1fr)_auto] items-center gap-3 border-t border-foreground py-3">
                  <span className="eyebrow text-muted-foreground">0{i + 1}</span>
                  <span className="font-medium group-hover:underline">{text}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </>
  );
}

function Programme() {
  return (
    <Section eyebrow="Programme" title="Example three-day schedule">
      <DemoNote className="mb-6">
        Session titles, times and rooms are illustrative examples, not the published agenda. Only
        the dates and venue are confirmed.
      </DemoNote>
      <Tabs defaultValue="Day 1">
        <TabsList className="h-auto w-full justify-start gap-1 rounded-none border-b border-foreground bg-transparent p-0">
          {PROGRAMME.map((d) => (
            <TabsTrigger key={d.day} value={d.day} className="rounded-none border border-b-0 border-transparent px-4 py-2.5 text-base data-[state=active]:border-foreground data-[state=active]:bg-brand data-[state=active]:text-brand-foreground data-[state=active]:shadow-none">
              {d.day}
            </TabsTrigger>
          ))}
        </TabsList>
        {PROGRAMME.map((d) => (
          <TabsContent key={d.day} value={d.day} className="mt-6">
            <h2 className="font-display text-2xl">{d.date}</h2>
            <ol className="mt-4">
              {d.sessions.map(([time, title, room]) => (
                <li key={time} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-4 border-t border-border py-4 sm:grid-cols-[6rem_minmax(0,1fr)_12rem]">
                  <span className="font-mono text-sm font-medium tabular-nums">{time}</span>
                  <span className="font-medium">{title}</span>
                  <span className="col-start-2 text-sm text-muted-foreground sm:col-start-3">{room}</span>
                </li>
              ))}
            </ol>
          </TabsContent>
        ))}
      </Tabs>
    </Section>
  );
}

const ABSTRACT_LABEL = { submitted: "Submitted", accepted: "Accepted", "revisions-requested": "Revisions requested" } as const;
const ABSTRACT_STYLE = {
  submitted: "border-teal/30 bg-teal-soft text-teal-deep",
  accepted: "border-success/40 bg-success-soft text-success",
  "revisions-requested": "border-destructive/40 bg-danger-soft text-destructive",
} as const;

export function AbstractChip({ status }: { status: keyof typeof ABSTRACT_LABEL }) {
  return <Chip className={ABSTRACT_STYLE[status]}>{ABSTRACT_LABEL[status]}</Chip>;
}

function Abstracts() {
  const { state, addAbstract } = useDemo();
  const mine = state.abstracts.filter((a) => a.author === DEMO_MEMBER.name);
  const [form, setForm] = useState({
    title: "Sample abstract: fictional evaluation of a training programme",
    theme: ABSTRACT_THEMES[0] ?? "",
    format: "Oral",
    summary:
      "Fictional summary: this sample abstract describes an invented evaluation of a refresher training programme and the lessons a team might draw from it.",
  });
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (form.title.trim().length < 10) return setError("Enter a title of at least 10 characters.");
    if (form.summary.trim().length < 50) return setError("Enter a summary of at least 50 characters.");
    setError("");
    addAbstract({ title: form.title.trim(), author: DEMO_MEMBER.name, theme: form.theme, format: form.format, summary: form.summary.trim() });
    toast.success("Sample abstract submitted for simulated review.");
  };

  return (
    <Section eyebrow="Abstract submission demo" title="Propose a talk or poster">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <form onSubmit={submit} noValidate className="min-w-0 space-y-5 border border-foreground bg-card p-5 sm:p-8">
          <div className="space-y-1.5">
            <Label htmlFor="abs-title">Abstract title</Label>
            <Input id="abs-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-background" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Pick id="abs-theme" label="Theme" value={form.theme} onChange={(v) => setForm({ ...form, theme: v })} options={ABSTRACT_THEMES.map((t) => ({ value: t, label: t }))} />
            <Pick id="abs-format" label="Preferred format" value={form.format} onChange={(v) => setForm({ ...form, format: v })} options={[{ value: "Oral", label: "Oral presentation" }, { value: "Poster", label: "Poster" }]} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="abs-summary">Summary (fictional example, editable)</Label>
            <Textarea id="abs-summary" rows={5} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="bg-background" />
          </div>
          <p className="text-sm text-muted-foreground">Submitting author: {DEMO_MEMBER.name} (locked sample).</p>
          <FormError>{error}</FormError>
          <Button type="submit" className="h-10 px-5">Submit sample abstract</Button>
        </form>
        <aside className="min-w-0">
          <h2 className="border-b border-foreground pb-3 font-display text-2xl">Your sample submissions</h2>
          {mine.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="Nothing submitted yet">Submit the pre-filled example to see it tracked here and in the admin review queue.</EmptyState>
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {mine.map((a) => (
                <li key={a.id} className="space-y-2 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="eyebrow text-muted-foreground">{a.id} · {a.format}</span>
                    <AbstractChip status={a.status} />
                  </div>
                  <p className="font-medium">{a.title}</p>
                  <p className="text-sm text-muted-foreground">{a.theme} · {fmtDate(a.submitted)}</p>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </Section>
  );
}

function Invoice({ booking }: { booking: Booking }) {
  return (
    <div className="border border-foreground bg-card">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border p-5">
        <div>
          <p className="eyebrow text-destructive">Specimen invoice · not a VAT invoice</p>
          <p className="mt-1 font-display text-2xl">{booking.id}</p>
        </div>
        <p className="text-sm text-muted-foreground">
          {booking.booker}
          <br />
          {booking.organisation}
          <br />
          {fmtDate(booking.created)}
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[26rem] text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th scope="col" className="p-3 pl-5 font-medium">Item</th>
              <th scope="col" className="p-3 text-right font-medium">Qty</th>
              <th scope="col" className="p-3 text-right font-medium">Unit</th>
              <th scope="col" className="p-3 pr-5 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {booking.lines.map((l) => (
              <tr key={l.label} className="border-b border-border">
                <td className="p-3 pl-5">{l.label}</td>
                <td className="p-3 text-right tabular-nums">{l.qty}</td>
                <td className="p-3 text-right tabular-nums">{gbp(l.unit)}</td>
                <td className="p-3 pr-5 text-right tabular-nums">{gbp(l.qty * l.unit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="ml-auto grid max-w-xs grid-cols-2 gap-y-1.5 p-5 text-sm">
        {booking.discount > 0 ? (
          <>
            <dt>Group discount</dt>
            <dd className="text-right tabular-nums">−{gbp(booking.discount)}</dd>
          </>
        ) : null}
        <dt>Net</dt>
        <dd className="text-right tabular-nums">{gbp(booking.net)}</dd>
        <dt>VAT at {VAT_RATE * 100}%</dt>
        <dd className="text-right tabular-nums">{gbp(booking.vat)}</dd>
        <dt className="border-t border-foreground pt-2 font-semibold">Total</dt>
        <dd className="border-t border-foreground pt-2 text-right font-display text-xl tabular-nums">{gbp(booking.total)}</dd>
      </dl>
    </div>
  );
}

function Book() {
  const { state, addBooking } = useDemo();
  const [qty, setQty] = useState<Record<string, number>>({});
  const [group, setGroup] = useState(false);
  const [dietary, setDietary] = useState("No requirements");
  const [po, setPo] = useState("PO-DEMO-1042");
  const [method, setMethod] = useState("card");
  const [stage, setStage] = useState<"select" | "checkout" | "done">("select");
  const [error, setError] = useState("");
  const [doneId, setDoneId] = useState<string | null>(null);

  const q = (id: string) => qty[id] ?? 0;
  const setQ = (id: string, n: number) => {
    setError("");
    setQty({ ...qty, [id]: n });
  };
  const ticketLines = TICKETS.map((t) => ({ label: t.label, qty: q(t.id), unit: t.unit })).filter((l) => l.qty > 0);
  const extraLines = EXTRAS.map((t) => ({ label: t.label, qty: q(t.id), unit: t.unit })).filter((l) => l.qty > 0);
  const delegates = ticketLines.reduce((n, l) => n + l.qty, 0);
  const totals = calculateTotals(ticketLines, extraLines, group);
  const done = doneId ? state.bookings.find((b) => b.id === doneId) : undefined;

  if (stage === "done" && done) {
    return (
      <Section eyebrow="Simulated checkout" title="Booking confirmed (simulated)">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="space-y-4">
            <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
              <Check className="size-6" aria-hidden="true" />
            </span>
            <p className="text-lg">
              Reference <strong>{done.id}</strong> for {done.delegates} delegate(s).
            </p>
            <p className="text-muted-foreground">
              No payment was taken and no confirmation email was sent. The booking now appears in
              MySRP and in the admin bookings table.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link to="/conference" search={{ view: "booking" }}>Go to my booking</Link>
              </Button>
              <Button variant="outline" className="border-foreground" onClick={() => { setQty({}); setGroup(false); setStage("select"); setDoneId(null); }}>
                Make another booking
              </Button>
            </div>
          </div>
          <Invoice booking={done} />
        </div>
      </Section>
    );
  }

  const summary = (
    <aside aria-labelledby="order-summary" className="min-w-0 self-start border border-foreground bg-card lg:sticky lg:top-16">
      <h2 id="order-summary" className="border-b border-border p-5 font-display text-2xl">Order summary</h2>
      <div className="space-y-3 p-5 text-sm">
        {ticketLines.length + extraLines.length === 0 ? (
          <p className="text-muted-foreground">No items selected yet.</p>
        ) : (
          <ul className="space-y-2">
            {[...ticketLines, ...extraLines].map((l) => (
              <li key={l.label} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                <span>{l.qty} × {l.label}</span>
                <span className="tabular-nums">{gbp(l.qty * l.unit)}</span>
              </li>
            ))}
          </ul>
        )}
        <dl className="grid grid-cols-2 gap-y-1.5 border-t border-border pt-3" aria-live="polite">
          {totals.discount > 0 ? (
            <>
              <dt>Group discount (10%)</dt>
              <dd className="text-right tabular-nums" data-testid="sum-discount">−{gbp(totals.discount)}</dd>
            </>
          ) : null}
          <dt>Net</dt>
          <dd className="text-right tabular-nums" data-testid="sum-net">{gbp(totals.net)}</dd>
          <dt>VAT at {VAT_RATE * 100}%</dt>
          <dd className="text-right tabular-nums" data-testid="sum-vat">{gbp(totals.vat)}</dd>
          <dt className="border-t border-foreground pt-2 font-semibold">Total</dt>
          <dd className="border-t border-foreground pt-2 text-right font-display text-2xl tabular-nums" data-testid="sum-total">{gbp(totals.total)}</dd>
        </dl>
        <p className="text-xs text-muted-foreground">Illustrative prices. VAT shown at the UK standard rate for demonstration.</p>
      </div>
    </aside>
  );

  const row = (item: { id: string; label: string; unit: number }) => (
    <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-t border-border py-4">
      <span className="min-w-0">
        <span className="block font-medium">{item.label}</span>
        <span className="text-sm text-muted-foreground">{gbp(item.unit)} + VAT · illustrative</span>
      </span>
      <Stepper value={q(item.id)} onChange={(n) => setQ(item.id, n)} label={item.label} />
    </li>
  );

  if (stage === "checkout") {
    return (
      <Section eyebrow="Simulated checkout" title="Details and payment">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <form
            noValidate
            className="min-w-0 space-y-6 border border-foreground bg-card p-5 sm:p-8"
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^[A-Z0-9-]{4,20}$/i.test(po.trim())) return setError("Enter a purchase order reference of 4 to 20 letters, numbers or hyphens.");
              const id = addBooking({
                booker: DEMO_MEMBER.name,
                organisation: DEMO_MEMBER.employer,
                delegates,
                lines: [...ticketLines, ...extraLines],
                discount: totals.discount,
                net: totals.net,
                vat: totals.vat,
                total: totals.total,
              });
              setDoneId(id);
              setStage("done");
              toast.success("Simulated booking confirmed. No payment taken.");
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["Booker", DEMO_MEMBER.name],
                ["Organisation", DEMO_MEMBER.employer],
                ["Email", DEMO_MEMBER.email],
              ].map(([k, v]) => (
                <div key={k} className="space-y-1.5">
                  <Label htmlFor={`co-${k}`}>{k} (locked sample)</Label>
                  <Input id={`co-${k}`} value={v} readOnly className="bg-muted" />
                </div>
              ))}
              <div className="space-y-1.5">
                <Label htmlFor="co-po">Purchase order reference (fictional)</Label>
                <Input id="co-po" value={po} onChange={(e) => { setPo(e.target.value); setError(""); }} className="bg-background" />
              </div>
            </div>
            <fieldset>
              <legend className="mb-3 font-medium">Simulated payment method</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["card", "Simulated card payment", "No card details are requested."],
                  ["invoice", "Simulated invoice request", "A specimen invoice is shown on screen."],
                ].map(([id, title, note]) => (
                  <label key={id} className="flex cursor-pointer items-start gap-3 border border-input bg-background p-4 has-checked:border-foreground has-checked:bg-brand-soft has-focus-visible:outline-3 has-focus-visible:outline-ring">
                    <input type="radio" name="method" className="mt-1 size-4 accent-[var(--foreground)]" checked={method === id} onChange={() => setMethod(id ?? "card")} />
                    <span>
                      <span className="block font-medium">{title}</span>
                      <span className="text-sm text-muted-foreground">{note}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <DemoNote>No financial transaction takes place. There is no payment provider connected to this concept.</DemoNote>
            <FormError>{error}</FormError>
            <div className="flex flex-wrap justify-between gap-3">
              <Button type="button" variant="outline" className="border-foreground" onClick={() => { setStage("select"); setError(""); }}>
                <ArrowLeft aria-hidden="true" /> Back to selection
              </Button>
              <Button type="submit" className="h-10 px-5">Confirm simulated booking</Button>
            </div>
          </form>
          {summary}
        </div>
      </Section>
    );
  }

  return (
    <Section eyebrow="Booking demo" title="Tickets, rooms and meals">
      <DemoNote className="mb-8">All prices and options are illustrative examples. Nothing is charged.</DemoNote>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 space-y-10">
          <section aria-labelledby="t-tickets">
            <h2 id="t-tickets" className="font-display text-2xl">1. Tickets</h2>
            <ul className="mt-3 border-b border-border">{TICKETS.map(row)}</ul>
            <div className="mt-4 flex items-start gap-3 border border-input bg-card p-4">
              <Switch id="group" checked={group} onCheckedChange={setGroup} className="mt-0.5" />
              <div>
                <Label htmlFor="group" className="cursor-pointer">Group booking for one organisation</Label>
                <p className="text-sm text-muted-foreground" aria-live="polite">
                  {group
                    ? totals.groupApplied
                      ? `Illustrative 10% group discount applied to ${delegates} tickets.`
                      : `Add ${GROUP_MIN - delegates} more delegate ticket(s) to reach the illustrative group rate (${GROUP_MIN}+).`
                    : `Illustrative rule: 10% off tickets for ${GROUP_MIN} or more delegates.`}
                </p>
              </div>
            </div>
          </section>
          <section aria-labelledby="t-acc">
            <h2 id="t-acc" className="font-display text-2xl">2. Accommodation (illustrative)</h2>
            <ul className="mt-3 border-b border-border">{EXTRAS.filter((e) => e.group === "Accommodation").map(row)}</ul>
          </section>
          <section aria-labelledby="t-meals">
            <h2 id="t-meals" className="font-display text-2xl">3. Meals (illustrative)</h2>
            <ul className="mt-3 border-b border-border">{EXTRAS.filter((e) => e.group === "Meals").map(row)}</ul>
            <Pick
              id="dietary"
              label="Dietary requirements"
              value={dietary}
              onChange={setDietary}
              options={["No requirements", "Vegetarian", "Vegan", "Gluten free", "Halal"].map((d) => ({ value: d, label: d }))}
              className="mt-4 sm:max-w-xs"
            />
          </section>
          <FormError>{error}</FormError>
          <Button
            size="lg"
            className="h-12 px-6 text-base"
            onClick={() => {
              if (delegates < 1) return setError("Select at least one ticket before continuing to checkout.");
              setError("");
              setStage("checkout");
            }}
          >
            Continue to simulated checkout <ArrowRight aria-hidden="true" />
          </Button>
        </div>
        {summary}
      </div>
    </Section>
  );
}

function MyBooking() {
  const { state, patchBooking } = useDemo();
  const booking = state.bookings.find((b) => b.booker === DEMO_MEMBER.name);
  const [rating, setRating] = useState(0);
  const [error, setError] = useState("");

  if (!booking) {
    return (
      <Section eyebrow="My booking" title="Attendance, feedback and certificate">
        <EmptyState
          title="No booking for Sample Member A yet"
          action={
            <Button asChild>
              <Link to="/conference" search={{ view: "book" }}>Start a simulated booking</Link>
            </Button>
          }
        >
          Complete the simulated checkout first; the progression from attendance to certificate then appears here.
        </EmptyState>
      </Section>
    );
  }

  const steps = [
    { title: "Booked", done: true },
    { title: "Attendance recorded", done: booking.attended },
    { title: "Feedback given", done: booking.feedback !== null },
    { title: "Certificate issued", done: booking.certificate },
  ];
  const currentStep = steps.findIndex((s) => !s.done);

  return (
    <Section eyebrow="My booking" title="Attendance, feedback and certificate">
      <ol className="grid gap-px border border-border bg-border sm:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.title} className={cn("flex items-center gap-3 p-4", s.done ? "bg-success-soft" : i === currentStep ? "bg-brand-soft" : "bg-card")}>
            <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold", s.done ? "border-success bg-success text-background" : "border-foreground")}>
              {s.done ? <Check className="size-4" aria-hidden="true" /> : i + 1}
            </span>
            <span className="text-sm font-medium">
              {s.title}
              <span className="sr-only">{s.done ? " (complete)" : i === currentStep ? " (current step)" : " (not started)"}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="min-w-0 space-y-5 border border-foreground bg-card p-5 sm:p-6">
          {!booking.attended ? (
            <>
              <h2 className="font-display text-2xl">Record attendance</h2>
              <p className="text-muted-foreground">
                At the venue, attendance would be recorded at registration. An administrator can also mark it in the admin workspace.
              </p>
              <Button onClick={() => { patchBooking(booking.id, { attended: true }, "member", "Attendance recorded at simulated check-in"); toast.success("Simulated check-in recorded."); }}>
                Simulate venue check-in
              </Button>
            </>
          ) : booking.feedback === null ? (
            <form
              noValidate
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (rating < 1) return setError("Choose a rating from 1 to 5.");
                setError("");
                patchBooking(booking.id, { feedback: rating }, "member", `Feedback submitted (${rating}/5)`);
                toast.success("Sample feedback recorded.");
              }}
            >
              <h2 className="font-display text-2xl">Give feedback</h2>
              <fieldset>
                <legend className="mb-2 font-medium">Overall rating (sample)</legend>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <label key={n} className="flex size-11 cursor-pointer items-center justify-center border border-input bg-background font-semibold has-checked:border-foreground has-checked:bg-brand has-focus-visible:outline-3 has-focus-visible:outline-ring">
                      <input type="radio" name="rating" className="sr-only" checked={rating === n} onChange={() => { setRating(n); setError(""); }} aria-label={`${n} out of 5`} />
                      {n}
                    </label>
                  ))}
                </div>
              </fieldset>
              <FormError>{error}</FormError>
              <Button type="submit">Submit sample feedback</Button>
            </form>
          ) : !booking.certificate ? (
            <>
              <h2 className="font-display text-2xl">Certificate of attendance</h2>
              <p className="text-muted-foreground">Attendance and feedback are recorded, so the certificate can be released.</p>
              <Button onClick={() => { patchBooking(booking.id, { certificate: true }, "member", "Attendance certificate generated (simulated)"); toast.success("Specimen certificate available."); }}>
                Generate specimen certificate
              </Button>
            </>
          ) : (
            <>
              <h2 className="font-display text-2xl">All steps complete</h2>
              <p className="text-muted-foreground">The specimen certificate is also listed under Certificates in MySRP.</p>
              <div className="flex flex-wrap gap-3">
                <SpecimenCertificate
                  title="Certificate of Attendance"
                  recipient={booking.booker}
                  detail="SRP Annual Conference 2027, 11–13 May 2027, Bournemouth International Centre."
                  reference={`SPECIMEN · ${booking.id}`}
                />
                <Button asChild variant="ghost" size="sm" className="h-9">
                  <Link to="/mysrp" search={{ tab: "certificates" }}>Open MySRP certificates</Link>
                </Button>
              </div>
            </>
          )}
        </div>
        <Invoice booking={booking} />
      </div>
    </Section>
  );
}
