import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  CalendarCheck,
  ClipboardCheck,
  Download,
  FileStack,
  History,
  KeyRound,
  LayoutDashboard,
  Newspaper,
  Pencil,
  Plus,
} from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { AbstractChip } from "@/components/conference/ConferenceSite";
import { ConceptDisclaimer } from "@/components/demo/DemoBanner";
import { RoleSwitch } from "@/components/demo/RoleSwitch";
import { ResourceEditor } from "@/components/resources/ResourceEditor";
import {
  AccessBadge,
  Chip,
  DemoNote,
  EmptyState,
  FormError,
  Pick,
  StatusBadge,
} from "@/components/site/primitives";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { bookingsToCsv, fmtDate, gbp, STATUS_LABEL, STATUS_ORDER } from "@/lib/demo/logic";
import { ROLE_LABEL, useDemo } from "@/lib/demo/store";
import type { NewsItem, Resource, Role } from "@/lib/demo/types";
import { cn } from "@/lib/utils";

export const ADMIN_TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "applications", label: "Applications", icon: ClipboardCheck },
  { id: "documents", label: "Documents", icon: FileStack },
  { id: "events", label: "Events", icon: CalendarCheck },
  { id: "content", label: "Content", icon: Newspaper },
  { id: "audit", label: "Audit log", icon: History },
  { id: "permissions", label: "Permissions", icon: KeyRound },
] as const;
export type AdminTab = (typeof ADMIN_TABS)[number]["id"];

const th = "p-3 text-left text-xs font-semibold tracking-wide uppercase text-muted-foreground whitespace-nowrap";
const td = "p-3 align-top";

function TableWrap({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className="overflow-x-auto border border-border bg-card" role="region" aria-label={label} tabIndex={0}>
      <table className="w-full min-w-[44rem] text-sm">{children}</table>
    </div>
  );
}

export function AdminWorkspace({ tab }: { tab: AdminTab }) {
  const { state, setRole } = useDemo();
  const current = ADMIN_TABS.find((t) => t.id === tab) ?? ADMIN_TABS[0];
  return (
    <div className="flex min-h-screen flex-col lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="on-dark bg-ink text-ink-foreground lg:min-h-full">
        <div className="flex items-center justify-between gap-3 px-4 py-4 lg:block lg:px-5 lg:py-6">
          <Link to="/admin" className="inline-flex items-baseline gap-2" aria-label="Admin overview">
            <span className="bg-brand px-2 py-0.5 font-display text-xl leading-tight font-semibold text-brand-foreground">SRP</span>
            <span className="eyebrow text-ink-muted">admin · simulated</span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline lg:mt-4">
            <ArrowLeft className="size-4" aria-hidden="true" /> Public site
          </Link>
        </div>
        <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto px-4 pb-3 lg:flex-col lg:gap-0 lg:px-0 lg:pb-0">
          {ADMIN_TABS.map((t) => {
            const on = t.id === current.id;
            return (
              <Link
                key={t.id}
                to="/admin"
                search={{ tab: t.id }}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex shrink-0 items-center gap-2 px-3 py-2 text-sm font-medium whitespace-nowrap lg:border-l-4 lg:px-5 lg:py-3",
                  on ? "bg-brand text-brand-foreground lg:border-ink-foreground" : "border-transparent hover:bg-ink-line",
                )}
              >
                <t.icon className="size-4" aria-hidden="true" />
                {t.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-secondary">
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-border bg-card px-4 py-4 sm:px-8">
          <div>
            <p className="eyebrow text-teal">Admin workspace</p>
            <h1 className="font-display text-3xl">{current.label}</h1>
          </div>
          <RoleSwitch id="admin-role" className="w-48" />
        </header>
        <main id="main" className="min-w-0 flex-1 space-y-6 px-4 py-6 sm:px-8 sm:py-8">
          <DemoNote>
            Simulated workspace, open to reviewers without sign-in. All records are synthetic and
            changes stay in this browser.
            {state.role !== "admin" ? (
              <>
                {" "}
                You are viewing as <strong>{ROLE_LABEL[state.role]}</strong>; in a live service this
                area would be limited to administrators.{" "}
                <button type="button" className="font-semibold underline underline-offset-4" onClick={() => setRole("admin")}>
                  Switch to simulated Administrator
                </button>
              </>
            ) : null}
          </DemoNote>
          {current.id === "overview" ? <Overview /> : null}
          {current.id === "applications" ? <Applications /> : null}
          {current.id === "documents" ? <Documents /> : null}
          {current.id === "events" ? <Events /> : null}
          {current.id === "content" ? <Content /> : null}
          {current.id === "audit" ? <Audit /> : null}
          {current.id === "permissions" ? <Permissions /> : null}
        </main>
        <footer className="border-t border-border bg-card px-4 py-5 sm:px-8">
          <ConceptDisclaimer className="max-w-4xl text-xs leading-relaxed text-muted-foreground" />
        </footer>
      </div>
    </div>
  );
}

const fmtStamp = (iso: string) => `${fmtDate(iso)}, ${iso.slice(11, 16)} UTC`;

function Overview() {
  const { state } = useDemo();
  const awaiting = state.applications.filter((a) => a.status === "submitted" || a.status === "in-review").length;
  const net = state.bookings.reduce((n, b) => n + b.net, 0);
  const delegates = state.bookings.reduce((n, b) => n + b.delegates, 0);
  const kpis: [string, string, string, AdminTab][] = [
    ["Applications awaiting decision", String(awaiting), `${state.applications.length} sample applications`, "applications"],
    ["Document records", String(state.resources.length), `${state.resources.filter((r) => r.access === "committee").length} committee-only`, "documents"],
    ["Conference delegates booked", String(delegates), `${state.bookings.length} sample bookings`, "events"],
    ["Booking value (net, illustrative)", gbp(net), "Synthetic figures", "events"],
    ["Abstracts awaiting review", String(state.abstracts.filter((a) => a.status === "submitted").length), `${state.abstracts.length} sample abstracts`, "events"],
    ["Published news items", String(state.news.filter((n) => n.published).length), `${state.news.length} sample items`, "content"],
  ];
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map(([k, v, note, tab]) => (
          <Link key={k} to="/admin" search={{ tab }} className="border border-border bg-card p-5 hover:border-foreground">
            <p className="eyebrow text-muted-foreground">{k}</p>
            <p className="mt-2 font-display text-4xl tabular-nums">{v}</p>
            <p className="mt-1 text-sm text-muted-foreground">{note} · sample KPI</p>
          </Link>
        ))}
      </div>
      <section className="border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-display text-xl">Latest activity</h2>
          <Link to="/admin" search={{ tab: "audit" }} className="text-sm font-medium underline underline-offset-4">Full audit log</Link>
        </div>
        <ul className="divide-y divide-border px-5">
          {state.audit.slice(0, 5).map((a) => (
            <li key={a.id} className="grid gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
              <span className="font-mono text-xs text-muted-foreground">{fmtStamp(a.at)}</span>
              <span className="min-w-0"><span className="font-medium">{a.action}</span> · <span className="text-muted-foreground">{a.detail}</span></span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

function Applications() {
  const { state, setApplicationStatus } = useDemo();
  const [filter, setFilter] = useState("");
  const rows = state.applications.filter((a) => !filter || a.status === filter);
  return (
    <>
      <Pick
        id="app-filter"
        label="Filter by status"
        value={filter}
        onChange={setFilter}
        options={[{ value: "", label: "All statuses" }, ...STATUS_ORDER.filter((s) => s !== "draft").map((s) => ({ value: s, label: STATUS_LABEL[s] }))]}
        className="max-w-xs"
      />
      {rows.length === 0 ? (
        <EmptyState title="No applications with this status">Choose another status or reset the demo data.</EmptyState>
      ) : (
        <TableWrap label="Applications review table">
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className={th}>Reference</th>
              <th scope="col" className={th}>Applicant (synthetic)</th>
              <th scope="col" className={th}>Workflow · category</th>
              <th scope="col" className={th}>Evidence</th>
              <th scope="col" className={th}>Status</th>
              <th scope="col" className={th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id} className="border-b border-border last:border-0">
                <td className={cn(td, "font-mono text-xs")}>{a.id}<br /><span className="text-muted-foreground">{fmtDate(a.updated)}</span></td>
                <td className={td}>{a.applicant}</td>
                <td className={td}>{a.flow === "membership" ? "Membership" : "Registration"} · <strong>{a.category}</strong></td>
                <td className={td}>{a.documents.length} mock file(s)<br /><span className="text-muted-foreground">{a.supporters.length} supporters</span></td>
                <td className={td}><StatusBadge status={a.status} /></td>
                <td className={td}>
                  {a.status === "approved" ? (
                    <span className="text-muted-foreground">Decision recorded</span>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {a.status === "submitted" ? (
                        <Button size="sm" variant="outline" className="border-foreground" onClick={() => setApplicationStatus(a.id, "in-review")} aria-label={`Start review of ${a.id}`}>Start review</Button>
                      ) : null}
                      {a.status !== "requested-evidence" ? (
                        <Button size="sm" variant="outline" className="border-foreground" onClick={() => { setApplicationStatus(a.id, "requested-evidence"); toast(`${a.id}: evidence requested (no email sent).`); }} aria-label={`Request evidence for ${a.id}`}>Request evidence</Button>
                      ) : null}
                      <Button size="sm" onClick={() => { setApplicationStatus(a.id, "approved"); toast.success(`${a.id} approved (simulated).`); }} aria-label={`Approve ${a.id}`}>Approve</Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
    </>
  );
}

function Documents() {
  const { state } = useDemo();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<Resource | null>(null);
  const [q, setQ] = useState("");
  const rows = state.resources.filter((r) => {
    const s = q.trim().toLowerCase();
    return !s || r.title.toLowerCase().includes(s) || r.filename.toLowerCase().includes(s) || r.keywords.some((k) => k.toLowerCase().includes(s));
  });
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="w-full max-w-sm space-y-1.5">
          <Label htmlFor="doc-q">Find a document record</Label>
          <Input id="doc-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Title, filename or keyword" className="bg-card" />
        </div>
        <Button onClick={() => { setTarget(null); setOpen(true); }}>
          <Plus aria-hidden="true" /> New sample record
        </Button>
      </div>
      {rows.length === 0 ? (
        <EmptyState title="No document records match">Clear the search box to list all sample records.</EmptyState>
      ) : (
        <TableWrap label="Document management table">
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className={th}>Title and original filename</th>
              <th scope="col" className={th}>Keywords</th>
              <th scope="col" className={th}>Permission</th>
              <th scope="col" className={th}>Date</th>
              <th scope="col" className={th}><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-border last:border-0">
                <td className={td}>
                  <span className="font-medium">{r.title}</span>
                  <br />
                  <span className="font-mono text-xs text-muted-foreground">{r.filename}</span>
                </td>
                <td className={td}>{r.keywords.join(", ")}</td>
                <td className={td}><AccessBadge access={r.access} /></td>
                <td className={cn(td, "whitespace-nowrap")}>{fmtDate(r.date)}</td>
                <td className={td}>
                  <Button size="sm" variant="outline" className="border-foreground" onClick={() => { setTarget(r); setOpen(true); }} aria-label={`Edit ${r.id}`}>
                    <Pencil aria-hidden="true" /> Edit
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
      <ResourceEditor open={open} onOpenChange={setOpen} target={target} />
    </>
  );
}

function Events() {
  const { state, patchBooking, setAbstractStatus } = useDemo();
  const exportCsv = () => {
    const blob = new Blob([bookingsToCsv(state.bookings)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "srp-concept-synthetic-bookings.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast.success(`CSV of ${state.bookings.length} synthetic bookings exported.`);
  };
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl">Annual Conference 2027 bookings</h2>
        <Button variant="outline" className="border-foreground" onClick={exportCsv} disabled={state.bookings.length === 0}>
          <Download aria-hidden="true" /> Export synthetic bookings (CSV)
        </Button>
      </div>
      {state.bookings.length === 0 ? (
        <EmptyState title="No bookings">Create one from the conference microsite.</EmptyState>
      ) : (
        <TableWrap label="Event bookings table">
          <thead>
            <tr className="border-b border-border">
              <th scope="col" className={th}>Reference</th>
              <th scope="col" className={th}>Booker (synthetic)</th>
              <th scope="col" className={th}>Delegates</th>
              <th scope="col" className={th}>Total inc. VAT</th>
              <th scope="col" className={th}>Attended</th>
              <th scope="col" className={th}>Certificate</th>
            </tr>
          </thead>
          <tbody>
            {state.bookings.map((b) => (
              <tr key={b.id} className="border-b border-border last:border-0">
                <td className={cn(td, "font-mono text-xs")}>{b.id}<br /><span className="text-muted-foreground">{fmtDate(b.created)}</span></td>
                <td className={td}>{b.booker}<br /><span className="text-muted-foreground">{b.organisation}</span></td>
                <td className={cn(td, "tabular-nums")}>{b.delegates}</td>
                <td className={cn(td, "tabular-nums")}>{gbp(b.total)}</td>
                <td className={td}>
                  <span className="flex items-center gap-2">
                    <Switch
                      checked={b.attended}
                      onCheckedChange={(v) => patchBooking(b.id, v ? { attended: true } : { attended: false, certificate: false }, "admin", v ? "Attendance marked" : "Attendance unmarked")}
                      aria-label={`Mark attendance for ${b.id}`}
                    />
                    <span>{b.attended ? "Yes" : "No"}</span>
                  </span>
                </td>
                <td className={td}>
                  {b.certificate ? (
                    <Chip className="border-success/40 bg-success-soft text-success">Issued (simulated)</Chip>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-foreground"
                      disabled={!b.attended}
                      onClick={() => { patchBooking(b.id, { certificate: true }, "admin", "Attendance certificate issued (simulated)"); toast.success(`${b.id}: specimen certificate issued.`); }}
                      aria-label={`Issue certificate for ${b.id}`}
                    >
                      Issue certificate
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
      <p className="text-sm text-muted-foreground">A certificate can be issued only once attendance is marked.</p>

      <h2 className="pt-4 font-display text-2xl">Abstract review</h2>
      {state.abstracts.length === 0 ? (
        <EmptyState title="No abstracts submitted">Submit one from the conference microsite.</EmptyState>
      ) : (
        <ul className="divide-y divide-border border border-border bg-card">
          {state.abstracts.map((a) => (
            <li key={a.id} className="grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2">
                  <span className="eyebrow text-muted-foreground">{a.id} · {a.format}</span>
                  <AbstractChip status={a.status} />
                </p>
                <p className="mt-1 font-medium">{a.title}</p>
                <p className="text-sm text-muted-foreground">{a.author} · {a.theme}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" className="border-foreground" disabled={a.status === "revisions-requested"} onClick={() => setAbstractStatus(a.id, "revisions-requested")} aria-label={`Request revisions for ${a.id}`}>Request revisions</Button>
                <Button size="sm" disabled={a.status === "accepted"} onClick={() => setAbstractStatus(a.id, "accepted")} aria-label={`Accept ${a.id}`}>Accept</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const NEWS_BLANK = { title: "Sample news: new item", summary: "An example summary written in the content editor for this demonstration.", tag: "Society", date: "2026-12-29", published: true };

function Content() {
  const { state, saveNews } = useDemo();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<NewsItem | null>(null);
  const [form, setForm] = useState(NEWS_BLANK);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(target ? { title: target.title, summary: target.summary, tag: target.tag, date: target.date, published: target.published } : NEWS_BLANK);
  }, [open, target]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (form.title.trim().length < 5) return setError("Enter a headline of at least 5 characters.");
    if (form.summary.trim().length < 20) return setError("Enter a summary of at least 20 characters.");
    saveNews({ ...form, title: form.title.trim(), summary: form.summary.trim() }, target?.id ?? null);
    toast.success(target ? "Sample news item updated." : "Sample news item created.");
    setOpen(false);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">
          Published items appear on the <Link to="/" className="font-medium text-foreground underline underline-offset-4">home page</Link> straight away.
        </p>
        <Button onClick={() => { setTarget(null); setOpen(true); }}>
          <Plus aria-hidden="true" /> New sample news item
        </Button>
      </div>
      <ul className="divide-y divide-border border border-border bg-card">
        {state.news.map((n) => (
          <li key={n.id} className="grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2">
                <span className="eyebrow text-muted-foreground">{n.id} · {n.tag} · {fmtDate(n.date)}</span>
                <Chip className={n.published ? "border-success/40 bg-success-soft text-success" : "border-border bg-muted"}>{n.published ? "Published" : "Draft"}</Chip>
              </p>
              <p className="mt-1 font-medium">{n.title}</p>
              <p className="text-sm text-muted-foreground">{n.summary}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-2 text-sm">
                <Switch checked={n.published} onCheckedChange={(v) => saveNews({ title: n.title, summary: n.summary, tag: n.tag, date: n.date, published: v }, n.id)} aria-label={`Published: ${n.title}`} />
                Published
              </span>
              <Button size="sm" variant="outline" className="border-foreground" onClick={() => { setTarget(n); setOpen(true); }} aria-label={`Edit ${n.id}`}>
                <Pencil aria-hidden="true" /> Edit
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">{target ? `Edit ${target.id}` : "New sample news item"}</DialogTitle>
            <DialogDescription>Content editor for sample news.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submit} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="news-title">Headline</Label>
              <Input id="news-title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="news-summary">Summary</Label>
              <Textarea id="news-summary" rows={4} value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Pick id="news-tag" label="Section" value={form.tag} onChange={(v) => setForm({ ...form, tag: v })} options={["Society", "Events", "Resources", "Membership"].map((t) => ({ value: t, label: t }))} />
              <div className="space-y-1.5">
                <Label htmlFor="news-date">Date</Label>
                <Input id="news-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch id="news-pub" checked={form.published} onCheckedChange={(v) => setForm({ ...form, published: v })} />
              <Label htmlFor="news-pub">Publish to home page</Label>
            </div>
            <FormError>{error}</FormError>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">Save news item</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Audit() {
  const { state } = useDemo();
  return state.audit.length === 0 ? (
    <EmptyState title="No audit entries">Actions taken anywhere in the demonstration are recorded here.</EmptyState>
  ) : (
    <TableWrap label="Audit log table">
      <thead>
        <tr className="border-b border-border">
          <th scope="col" className={th}>When</th>
          <th scope="col" className={th}>Actor (synthetic)</th>
          <th scope="col" className={th}>Action</th>
          <th scope="col" className={th}>Detail</th>
        </tr>
      </thead>
      <tbody>
        {state.audit.map((a) => (
          <tr key={a.id} className="border-b border-border last:border-0">
            <td className={cn(td, "font-mono text-xs whitespace-nowrap")}>{fmtStamp(a.at)}</td>
            <td className={td}>{a.actor}</td>
            <td className={cn(td, "font-medium")}>{a.action}</td>
            <td className={cn(td, "text-muted-foreground")}>{a.detail}</td>
          </tr>
        ))}
      </tbody>
    </TableWrap>
  );
}

const ROLES: Role[] = ["public", "member", "committee", "admin"];
const CAPABILITIES: [string, Role[]][] = [
  ["View public resources", ["public", "member", "committee", "admin"]],
  ["View member resources", ["member", "committee", "admin"]],
  ["View committee papers", ["committee", "admin"]],
  ["Use MySRP and record CPD", ["member", "committee", "admin"]],
  ["Submit applications and bookings", ["member", "committee", "admin"]],
  ["Review applications", ["admin"]],
  ["Edit document metadata and permissions", ["admin"]],
  ["Manage bookings, attendance and certificates", ["admin"]],
  ["Edit news content", ["admin"]],
  ["View audit log", ["admin"]],
];

function Permissions() {
  const { state } = useDemo();
  return (
    <>
      <p className="max-w-2xl text-muted-foreground">
        A preview of how roles could map to capabilities. The highlighted column follows the
        simulated role selected above. Illustrative only; it enforces nothing.
      </p>
      <TableWrap label="Role permissions preview">
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className={th}>Capability</th>
            {ROLES.map((r) => (
              <th key={r} scope="col" className={cn(th, "text-center", r === state.role && "bg-brand text-brand-foreground")}>
                {ROLE_LABEL[r]}
                {r === state.role ? <span className="sr-only"> (selected role)</span> : null}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CAPABILITIES.map(([cap, roles]) => (
            <tr key={cap} className="border-b border-border last:border-0">
              <th scope="row" className={cn(td, "text-left font-medium")}>{cap}</th>
              {ROLES.map((r) => (
                <td key={r} className={cn(td, "text-center", r === state.role && "bg-brand-soft")}>
                  {roles.includes(r) ? <span className="font-semibold">Yes</span> : <span className="text-muted-foreground">No</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </TableWrap>
    </>
  );
}
