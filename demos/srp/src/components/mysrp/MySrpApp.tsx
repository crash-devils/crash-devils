import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Award,
  BookOpenCheck,
  CalendarDays,
  ClipboardList,
  IdCard,
  LayoutDashboard,
  Plus,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { ConceptDisclaimer } from "@/components/demo/DemoBanner";
import { RoleSwitch } from "@/components/demo/RoleSwitch";
import { SpecimenCertificate } from "@/components/demo/SpecimenCertificate";
import {
  Chip,
  DemoNote,
  EmptyState,
  FormError,
  Pick,
  StatusBadge,
  StatusStepper,
} from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { fmtDate, gbp } from "@/lib/demo/logic";
import { CPD_TYPES, DEMO_MEMBER } from "@/lib/demo/seed";
import { ROLE_LABEL, useDemo } from "@/lib/demo/store";
import { cn } from "@/lib/utils";

export const MYSRP_TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "profile", label: "Profile", icon: UserRound },
  { id: "membership", label: "Membership", icon: IdCard },
  { id: "registration", label: "Registration", icon: ShieldCheck },
  { id: "applications", label: "Applications", icon: ClipboardList },
  { id: "cpd", label: "CPD", icon: BookOpenCheck },
  { id: "events", label: "Event bookings", icon: CalendarDays },
  { id: "certificates", label: "Certificates", icon: Award },
] as const;

export type MySrpTab = (typeof MYSRP_TABS)[number]["id"];

function Panel({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="min-w-0 border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 className="font-display text-xl">{title}</h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="eyebrow text-muted-foreground">{k}</dt>
          <dd className="mt-1 break-words">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function MySrpApp({ tab }: { tab: MySrpTab }) {
  const { state, setRole } = useDemo();
  const current = MYSRP_TABS.find((t) => t.id === tab) ?? MYSRP_TABS[0];

  return (
    <div className="flex min-h-screen flex-col bg-secondary">
      <header className="border-b border-foreground bg-card">
        <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-3">
          <div className="flex items-center gap-4">
            <Link to="/mysrp" className="inline-flex items-baseline gap-2" aria-label="MySRP overview">
              <span className="bg-ink px-2 py-0.5 font-display text-2xl leading-tight font-semibold text-brand">
                MySRP
              </span>
              <span className="eyebrow hidden sm:inline">demo member area</span>
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <RoleSwitch id="mysrp-role" hideLabel className="w-44" />
            <Button asChild variant="ghost" size="sm" className="h-9">
              <Link to="/">
                <ArrowLeft aria-hidden="true" />
                <span className="hidden sm:inline">Public site</span>
                <span className="sm:hidden">Site</span>
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="shell flex-1 py-6 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 lg:py-10">
        <aside className="min-w-0">
          <div className="hidden border border-border bg-card p-5 lg:block">
            <span className="flex size-12 items-center justify-center rounded-full bg-brand font-display text-lg font-semibold text-brand-foreground" aria-hidden="true">
              {DEMO_MEMBER.initials}
            </span>
            <p className="mt-3 font-semibold">{DEMO_MEMBER.name}</p>
            <p className="text-sm text-muted-foreground">
              {DEMO_MEMBER.category} · {DEMO_MEMBER.memberNo}
            </p>
          </div>
          <nav
            aria-label="MySRP sections"
            className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-4 lg:flex-col lg:gap-0 lg:overflow-visible lg:border lg:border-border lg:bg-card lg:p-0"
          >
            {MYSRP_TABS.map((t) => {
              const Icon = t.icon;
              const on = t.id === current.id;
              return (
                <Link
                  key={t.id}
                  to="/mysrp"
                  search={{ tab: t.id }}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-2 border px-3 py-2 text-sm font-medium whitespace-nowrap lg:border-0 lg:border-b lg:border-border lg:px-4 lg:py-3 lg:last:border-b-0",
                    on
                      ? "border-foreground bg-foreground text-background"
                      : "border-input bg-card hover:bg-accent",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {t.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main id="main" className="min-w-0 space-y-6">
          <DemoNote>
            Demo member access: no sign-in takes place and this is not real authentication. You are
            viewing as the simulated role <strong>{ROLE_LABEL[state.role]}</strong>.
          </DemoNote>

          {state.role === "public" ? (
            <EmptyState
              title="Member area hidden for the simulated Public role"
              action={<Button onClick={() => setRole("member")}>Switch to simulated Member role</Button>}
            >
              In a live service a public visitor would be asked to sign in here. Switch the simulated
              role to continue the walkthrough.
            </EmptyState>
          ) : (
            <>
              <h1 className="font-display text-3xl sm:text-4xl">{current.label}</h1>
              {current.id === "overview" ? <Overview /> : null}
              {current.id === "profile" ? <Profile /> : null}
              {current.id === "membership" ? <Membership /> : null}
              {current.id === "registration" ? <Registration /> : null}
              {current.id === "applications" ? <Applications /> : null}
              {current.id === "cpd" ? <Cpd /> : null}
              {current.id === "events" ? <Events /> : null}
              {current.id === "certificates" ? <Certificates /> : null}
              {state.role === "admin" ? (
                <p className="text-sm">
                  Simulated Administrator role:{" "}
                  <Link to="/admin" className="font-medium underline underline-offset-4">
                    open the admin workspace
                  </Link>
                  .
                </p>
              ) : null}
            </>
          )}
        </main>
      </div>

      <footer className="border-t border-border bg-card">
        <ConceptDisclaimer className="shell py-6 text-xs leading-relaxed text-muted-foreground" />
      </footer>
    </div>
  );
}

const hoursIn = (cpd: { date: string; hours: number }[], year: number) =>
  cpd.filter((c) => c.date.startsWith(String(year))).reduce((n, c) => n + c.hours, 0);

function Overview() {
  const { state } = useDemo();
  const year = state.declaration.year;
  const mine = state.applications.filter((a) => a.applicant === DEMO_MEMBER.name);
  const open = mine.filter((a) => a.status !== "approved");
  const bookings = state.bookings.filter((b) => b.booker === DEMO_MEMBER.name);
  const card = "flex flex-col gap-1 border border-border bg-card p-5 hover:border-foreground";
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link to="/mysrp" search={{ tab: "membership" }} className={card}>
          <span className="eyebrow text-muted-foreground">Membership</span>
          <span className="font-display text-2xl">{DEMO_MEMBER.category}</span>
          <span className="text-sm text-muted-foreground">Sample renewal {fmtDate(DEMO_MEMBER.renewal)}</span>
        </Link>
        <Link to="/mysrp" search={{ tab: "cpd" }} className={card}>
          <span className="eyebrow text-muted-foreground">CPD recorded in {year}</span>
          <span className="font-display text-2xl">{hoursIn(state.cpd, year)} hours</span>
          <span className="text-sm text-muted-foreground">
            Declaration: {state.declaration.submittedOn ? "made (simulated)" : "not yet made"}
          </span>
        </Link>
        <Link to="/mysrp" search={{ tab: "applications" }} className={card}>
          <span className="eyebrow text-muted-foreground">Open applications</span>
          <span className="font-display text-2xl">{open.length}</span>
          <span className="text-sm text-muted-foreground">{mine.length} in total</span>
        </Link>
        <Link to="/mysrp" search={{ tab: "events" }} className={card}>
          <span className="eyebrow text-muted-foreground">Event bookings</span>
          <span className="font-display text-2xl">{bookings.length}</span>
          <span className="text-sm text-muted-foreground">Annual Conference 2027</span>
        </Link>
      </div>
      <Panel title="Next steps">
        <ul className="divide-y divide-border">
          {open.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span>
                <span className="font-medium">{a.category}</span>{" "}
                <span className="text-sm text-muted-foreground">· {a.id}</span>
              </span>
              <StatusBadge status={a.status} />
            </li>
          ))}
          {!state.declaration.submittedOn ? (
            <li className="flex flex-wrap items-center justify-between gap-3 py-3">
              <span className="font-medium">Annual CPD declaration {year}</span>
              <Button asChild size="sm" variant="outline" className="border-foreground">
                <Link to="/mysrp" search={{ tab: "cpd" }}>Go to declaration</Link>
              </Button>
            </li>
          ) : null}
          {open.length === 0 && state.declaration.submittedOn ? (
            <li className="py-3 text-muted-foreground">Nothing outstanding in the sample record.</li>
          ) : null}
        </ul>
      </Panel>
    </>
  );
}

function Profile() {
  const [prefs, setPrefs] = useState({ bulletin: true, events: true, post: false });
  const row = (key: keyof typeof prefs, label: string) => (
    <div className="flex items-center justify-between gap-4 py-3">
      <Label htmlFor={`pref-${key}`} className="font-normal">{label}</Label>
      <Switch id={`pref-${key}`} checked={prefs[key]} onCheckedChange={(v) => setPrefs({ ...prefs, [key]: v })} />
    </div>
  );
  return (
    <>
      <Panel title="Synthetic profile">
        <Facts
          rows={[
            ["Name", DEMO_MEMBER.name],
            ["Member number", DEMO_MEMBER.memberNo],
            ["Email", DEMO_MEMBER.email],
            ["Employer", DEMO_MEMBER.employer],
            ["Regional group", DEMO_MEMBER.region],
            ["Joined", fmtDate(DEMO_MEMBER.joined)],
          ]}
        />
        <p className="mt-5 text-sm text-muted-foreground">
          Profile fields are fixed fictional values so that no real personal data can be entered.
        </p>
      </Panel>
      <Panel title="Communication preferences (simulated)">
        <div className="divide-y divide-border">
          {row("bulletin", "Members' bulletin by email")}
          {row("events", "Event announcements")}
          {row("post", "Printed journal by post")}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">Changes apply to this visit only and trigger no messages.</p>
      </Panel>
    </>
  );
}

function Membership() {
  return (
    <Panel title="Membership record" action={<Chip className="border-success/40 bg-success-soft text-success">Active (sample)</Chip>}>
      <Facts
        rows={[
          ["Category", DEMO_MEMBER.category],
          ["Member number", DEMO_MEMBER.memberNo],
          ["Member since", fmtDate(DEMO_MEMBER.joined)],
          ["Sample renewal date", fmtDate(DEMO_MEMBER.renewal)],
        ]}
      />
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild variant="outline" className="border-foreground">
          <Link to="/apply" search={{ flow: "membership" }}>Apply for a different category</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link to="/mysrp" search={{ tab: "certificates" }}>View membership certificate</Link>
        </Button>
      </div>
    </Panel>
  );
}

function Registration() {
  const { state } = useDemo();
  const regs = state.applications.filter((a) => a.applicant === DEMO_MEMBER.name && a.flow === "registration");
  return (
    <Panel title="Professional registration">
      {regs.length === 0 ? (
        <EmptyState
          title="No registration applications"
          action={
            <Button asChild>
              <Link to="/apply" search={{ flow: "registration" }}>Start a sample application</Link>
            </Button>
          }
        >
          CRadP, IRadP and TechRadP applications appear here.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-border">
          {regs.map((a) => (
            <li key={a.id} className="space-y-3 py-4 first:pt-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p>
                  <span className="font-display text-xl">{a.category}</span>{" "}
                  <span className="text-sm text-muted-foreground">· {a.id} · updated {fmtDate(a.updated)}</span>
                </p>
                <StatusBadge status={a.status} />
              </div>
              <StatusStepper status={a.status} />
            </li>
          ))}
        </ul>
      )}
      <p className="mt-5 text-sm text-muted-foreground">
        The fictional public register is shown in the{" "}
        <Link to="/rpc" className="font-medium text-foreground underline underline-offset-4">Radiation Protection Council concept subsite</Link>.
      </p>
    </Panel>
  );
}

function Applications() {
  const { state, resubmitEvidence } = useDemo();
  const mine = state.applications.filter((a) => a.applicant === DEMO_MEMBER.name);
  const drafts = state.drafts;
  return (
    <>
      {drafts.length > 0 ? (
        <Panel title="Saved drafts">
          <ul className="divide-y divide-border">
            {drafts.map((d) => (
              <li key={d.flow} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <span>
                  <span className="font-medium">{d.flow === "membership" ? "Membership" : "Professional registration"}</span>{" "}
                  <span className="text-sm text-muted-foreground">· {d.category || "no category"} · step {d.step + 1} of 5</span>
                </span>
                <span className="flex items-center gap-3">
                  <StatusBadge status="draft" />
                  <Button asChild size="sm">
                    <Link to="/apply" search={{ flow: d.flow }}>Resume</Link>
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
      <Panel
        title="Submitted applications"
        action={
          <Button asChild size="sm">
            <Link to="/apply"><Plus aria-hidden="true" />New application</Link>
          </Button>
        }
      >
        {mine.length === 0 ? (
          <EmptyState title="No applications">Start one from the application centre.</EmptyState>
        ) : (
          <ul className="divide-y divide-border">
            {mine.map((a) => (
              <li key={a.id} className="space-y-3 py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="min-w-0">
                    <span className="font-medium">
                      {a.flow === "membership" ? "Membership" : "Registration"} · {a.category}
                    </span>{" "}
                    <span className="text-sm text-muted-foreground">· {a.id} · {fmtDate(a.updated)}</span>
                  </p>
                  <StatusBadge status={a.status} />
                </div>
                <StatusStepper status={a.status} />
                {a.status === "requested-evidence" ? (
                  <Button size="sm" variant="outline" className="border-foreground" onClick={() => { resubmitEvidence(a.id); toast.success(`${a.id}: mock evidence attached.`); }}>
                    Attach sample evidence and resubmit
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

function Cpd() {
  const { state, addCpd, submitDeclaration } = useDemo();
  const year = state.declaration.year;
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    date: `${year}-11-18`,
    title: "Sample webinar: fictional update on monitoring practice",
    type: CPD_TYPES[0] ?? "",
    hours: "1.5",
    reflection: "Fictional reflection: identified two changes to trial in local procedures.",
  });
  const [error, setError] = useState("");
  const [agree, setAgree] = useState(false);
  const [declError, setDeclError] = useState("");
  const total = hoursIn(state.cpd, year);
  const sorted = [...state.cpd].sort((a, b) => b.date.localeCompare(a.date));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const hours = Number(form.hours);
    if (!form.title.trim()) return setError("Enter an activity title.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) return setError("Enter a valid date.");
    if (!Number.isFinite(hours) || hours <= 0 || hours > 100) return setError("Enter hours between 0.5 and 100.");
    addCpd({ date: form.date, title: form.title.trim(), type: form.type, hours, reflection: form.reflection.trim() });
    setError("");
    setOpen(false);
    toast.success("Sample CPD entry added.");
  };

  return (
    <>
      <Panel
        title={`CPD history · ${total} hours recorded in ${year}`}
        action={
          <Button size="sm" onClick={() => setOpen(!open)} aria-expanded={open}>
            <Plus aria-hidden="true" />
            Add sample CPD entry
          </Button>
        }
      >
        {open ? (
          <form onSubmit={submit} noValidate className="mb-6 space-y-4 border border-foreground bg-background p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="cpd-title">Activity title</Label>
                <Input id="cpd-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="bg-card" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cpd-date">Date</Label>
                <Input id="cpd-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="bg-card" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cpd-hours">Hours</Label>
                <Input id="cpd-hours" inputMode="decimal" value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} className="bg-card" />
              </div>
              <Pick id="cpd-type" label="Activity type" value={form.type} onChange={(v) => setForm({ ...form, type: v })} options={CPD_TYPES.map((t) => ({ value: t, label: t }))} className="sm:col-span-2" />
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="cpd-reflection">Reflection</Label>
                <Textarea id="cpd-reflection" rows={3} value={form.reflection} onChange={(e) => setForm({ ...form, reflection: e.target.value })} className="bg-card" />
              </div>
            </div>
            <FormError>{error}</FormError>
            <div className="flex flex-wrap gap-2">
              <Button type="submit">Save entry</Button>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            </div>
          </form>
        ) : null}
        {sorted.length === 0 ? (
          <EmptyState title="No CPD entries">Add a sample entry to begin.</EmptyState>
        ) : (
          <ul className="divide-y divide-border">
            {sorted.map((c) => (
              <li key={c.id} className="grid gap-1 py-4 first:pt-0 last:pb-0 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:gap-4">
                <span className="text-sm text-muted-foreground">{fmtDate(c.date)}</span>
                <span className="min-w-0">
                  <span className="block font-medium">{c.title}</span>
                  <span className="block text-sm text-muted-foreground">{c.type} · {c.reflection}</span>
                </span>
                <span className="font-display text-lg tabular-nums">{c.hours} h</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title={`Annual CPD declaration ${year} (simulated)`}>
        {state.declaration.submittedOn ? (
          <div className="border-l-4 border-success bg-success-soft p-4">
            <p className="font-semibold text-success">Declaration made on {fmtDate(state.declaration.submittedOn)}</p>
            <p className="mt-1 text-sm">
              {total} hours declared for {year}. A specimen confirmation is available under{" "}
              <Link to="/mysrp" search={{ tab: "certificates" }} className="font-medium underline underline-offset-4">Certificates</Link>.
            </p>
          </div>
        ) : (
          <form
            noValidate
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (total <= 0) return setDeclError(`Add at least one CPD entry dated ${year} before declaring.`);
              if (!agree) return setDeclError("Tick the confirmation box to make the declaration.");
              setDeclError("");
              submitDeclaration();
              toast.success("Simulated declaration recorded.");
            }}
          >
            <p>
              You are declaring <strong>{total} hours</strong> across{" "}
              {state.cpd.filter((c) => c.date.startsWith(String(year))).length} sample activities for {year}.
            </p>
            <div className="flex items-start gap-3">
              <Checkbox id="decl-agree" checked={agree} onCheckedChange={(v) => { setAgree(v === true); setDeclError(""); }} className="mt-0.5" />
              <Label htmlFor="decl-agree" className="cursor-pointer leading-snug font-normal">
                I confirm this sample CPD record is complete for the declaration year (simulated statement).
              </Label>
            </div>
            <FormError>{declError}</FormError>
            <Button type="submit">Make simulated declaration</Button>
          </form>
        )}
      </Panel>
    </>
  );
}

function Events() {
  const { state } = useDemo();
  const bookings = state.bookings.filter((b) => b.booker === DEMO_MEMBER.name);
  return (
    <Panel title="Event bookings">
      {bookings.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          action={
            <Button asChild>
              <Link to="/conference" search={{ view: "book" }}>Book the Annual Conference (simulated)</Link>
            </Button>
          }
        >
          Complete the simulated conference checkout and the booking will appear here.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-border">
          {bookings.map((b) => (
            <li key={b.id} className="space-y-2 py-4 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-medium">SRP Annual Conference 2027 · {b.id}</p>
                <p className="font-display text-lg">{gbp(b.total)}</p>
              </div>
              <p className="text-sm text-muted-foreground">
                {b.delegates} delegate(s) · booked {fmtDate(b.created)} · 11–13 May 2027
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Chip className={b.attended ? "border-success/40 bg-success-soft text-success" : "border-border bg-muted"}>
                  {b.attended ? "Attendance recorded" : "Attendance not recorded"}
                </Chip>
                <Chip className={b.certificate ? "border-success/40 bg-success-soft text-success" : "border-border bg-muted"}>
                  {b.certificate ? "Certificate issued" : "No certificate yet"}
                </Chip>
                <Button asChild size="sm" variant="outline" className="border-foreground">
                  <Link to="/conference" search={{ view: "booking" }}>Manage booking</Link>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function Certificates() {
  const { state } = useDemo();
  const year = state.declaration.year;
  const items: { title: string; detail: string; reference: string }[] = [
    {
      title: "Certificate of Membership",
      detail: `Sample record of ${DEMO_MEMBER.category} status. Illustrative wording only.`,
      reference: `SPECIMEN · ${DEMO_MEMBER.memberNo}`,
    },
  ];
  state.applications
    .filter((a) => a.applicant === DEMO_MEMBER.name && a.flow === "registration" && a.status === "approved")
    .forEach((a) =>
      items.push({
        title: `${a.category} registration certificate`,
        detail: "Sample confirmation of an approved registration application.",
        reference: `SPECIMEN · ${a.id}`,
      }),
    );
  if (state.declaration.submittedOn)
    items.push({
      title: `CPD declaration ${year}`,
      detail: `Simulated declaration of ${hoursIn(state.cpd, year)} hours made on ${fmtDate(state.declaration.submittedOn)}.`,
      reference: `SPECIMEN · CPD-${year}`,
    });
  state.bookings
    .filter((b) => b.booker === DEMO_MEMBER.name && b.certificate)
    .forEach((b) =>
      items.push({
        title: "Certificate of Attendance",
        detail: "SRP Annual Conference 2027, 11–13 May 2027, Bournemouth International Centre.",
        reference: `SPECIMEN · ${b.id}`,
      }),
    );
  return (
    <Panel title="Certificates">
      <ul className="divide-y divide-border">
        {items.map((c) => (
          <li key={c.reference} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4 first:pt-0 last:pb-0">
            <span className="min-w-0">
              <span className="block font-medium">{c.title}</span>
              <span className="block text-sm text-muted-foreground">{c.detail}</span>
            </span>
            <SpecimenCertificate title={c.title} recipient={DEMO_MEMBER.name} detail={c.detail} reference={c.reference} />
          </li>
        ))}
      </ul>
      <p className="mt-5 text-sm text-muted-foreground">
        Further certificates appear after a simulated CPD declaration, an approved registration or
        recorded conference attendance.
      </p>
    </Panel>
  );
}
