import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, FileText, Paperclip, Save, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import {
  DemoNote,
  EmptyState,
  FormError,
  Pick,
  StatusBadge,
  StatusStepper,
} from "@/components/site/primitives";
import { PageIntro } from "@/components/site/SiteShell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { fmtDate } from "@/lib/demo/logic";
import {
  DEMO_MEMBER,
  MEMBERSHIP_CATEGORIES,
  MOCK_DOCUMENTS,
  REGISTRATION_AWARDS,
  SPECIALISMS,
  SUPPORTERS,
} from "@/lib/demo/seed";
import { useDemo } from "@/lib/demo/store";
import type { Draft, Flow } from "@/lib/demo/types";
import { cn } from "@/lib/utils";

const FLOW_TITLE: Record<Flow, string> = {
  membership: "Membership",
  registration: "Professional registration",
};
const STEPS = ["Category", "Applicant", "Supporters", "Documents", "Review"];
const MIN_SUPPORTERS = 2;

type Form = Omit<Draft, "savedAt">;

const blank = (flow: Flow): Form => ({
  flow,
  step: 0,
  category: "",
  specialism: "Medical",
  statement:
    flow === "membership"
      ? "Fictional statement: I have worked in a sample radiation protection role for several years and wish to contribute to the Society's regional activities."
      : "Fictional statement: this sample summary outlines how the applicant meets the competence areas for the selected award, with references to mock evidence.",
  supporters: [],
  documents: [],
});

export function ApplicationCentre({ flow }: { flow: Flow }) {
  const { state, resubmitEvidence } = useDemo();
  const mine = state.applications.filter((a) => a.applicant === DEMO_MEMBER.name);

  const flowCard = (f: Flow, n: string, text: string) => (
    <Link
      to="/apply"
      search={{ flow: f }}
      aria-current={flow === f ? "page" : undefined}
      className={cn(
        "flex flex-col gap-2 border p-5 transition-colors",
        flow === f
          ? "border-foreground bg-brand text-brand-foreground"
          : "border-input bg-card hover:bg-accent",
      )}
    >
      <span className="eyebrow">{n}</span>
      <span className="font-display text-2xl">{FLOW_TITLE[f]}</span>
      <span className={cn("text-sm", flow === f ? "" : "text-muted-foreground")}>{text}</span>
    </Link>
  );

  return (
    <>
      <PageIntro eyebrow="Application centre" title="Two applications, one clear route for each.">
        <p>
          Membership and professional registration are separate workflows with their own
          categories, evidence and status tracking. Every submission here is simulated.
        </p>
      </PageIntro>

      <div className="shell py-10 lg:py-14">
        <nav aria-label="Choose a workflow" className="grid gap-4 sm:grid-cols-2">
          {flowCard("membership", "Workflow A", "Fellow, Member, Associate, Affiliate, Affiliated Organisation and Open.")}
          {flowCard("registration", "Workflow B", "CRadP, IRadP and TechRadP applications.")}
        </nav>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Wizard key={flow} flow={flow} />

          <aside aria-labelledby="my-apps" className="min-w-0">
            <h2 id="my-apps" className="border-b border-foreground pb-3 font-display text-2xl">
              Sample Member A's applications
            </h2>
            {mine.length === 0 ? (
              <div className="mt-4">
                <EmptyState title="No applications yet">Submit a sample application to see its status here.</EmptyState>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {mine.map((a) => (
                  <li key={a.id} className="space-y-3 py-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="eyebrow text-muted-foreground">{a.id}</p>
                        <p className="font-semibold">
                          {FLOW_TITLE[a.flow]} · {a.category}
                        </p>
                        <p className="text-sm text-muted-foreground">Updated {fmtDate(a.updated)}</p>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                    <StatusStepper status={a.status} />
                    {a.status === "requested-evidence" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-foreground"
                        onClick={() => {
                          resubmitEvidence(a.id);
                          toast.success(`${a.id}: mock evidence attached and returned to review.`);
                        }}
                      >
                        <Paperclip aria-hidden="true" />
                        Attach sample evidence and resubmit
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-sm text-muted-foreground">
              Reviewers can change these statuses in the{" "}
              <Link to="/admin" search={{ tab: "applications" }} className="font-medium text-foreground underline underline-offset-4">
                admin workspace
              </Link>
              .
            </p>
          </aside>
        </div>
      </div>
    </>
  );
}

function Wizard({ flow }: { flow: Flow }) {
  const { state, saveDraft, discardDraft, submitApplication } = useDemo();
  const draft = state.drafts.find((d) => d.flow === flow);
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const categories =
    flow === "membership"
      ? MEMBERSHIP_CATEGORIES.map((c) => ({ id: c.id, sub: c.kind }))
      : REGISTRATION_AWARDS.map((c) => ({ id: c.id, sub: c.name }));

  if (submittedId) {
    return (
      <section aria-live="polite" className="min-w-0 border border-foreground bg-card p-6 sm:p-10">
        <span className="flex size-12 items-center justify-center rounded-full bg-success-soft text-success">
          <Check className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-5 font-display text-3xl">Simulated submission received</h2>
        <p className="mt-2 text-muted-foreground">
          Reference <strong className="text-foreground">{submittedId}</strong>. Nothing has been sent:
          no email, no file and no personal data left this browser. The application now appears as
          Submitted in the tracker, in MySRP and in the admin review queue.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <Link to="/mysrp" search={{ tab: "applications" }}>Track in MySRP</Link>
          </Button>
          <Button variant="outline" className="border-foreground" onClick={() => setSubmittedId(null)}>
            Start another application
          </Button>
        </div>
      </section>
    );
  }

  if (!form) {
    return (
      <section className="min-w-0 border border-foreground bg-card p-6 sm:p-10">
        <p className="eyebrow text-teal">{FLOW_TITLE[flow]} application</p>
        <h2 className="mt-3 font-display text-3xl">Five short steps</h2>
        <ol className="mt-5 grid gap-2 text-sm sm:grid-cols-5">
          {STEPS.map((s, i) => (
            <li key={s} className="border-t-2 border-foreground pt-2">
              <span className="eyebrow text-muted-foreground">Step {i + 1}</span>
              <span className="block font-medium">{s}</span>
            </li>
          ))}
        </ol>
        {draft ? (
          <div className="mt-6 border-l-4 border-teal bg-teal-soft p-4">
            <p className="font-semibold">Saved draft found</p>
            <p className="text-sm text-muted-foreground">
              {draft.category || "No category chosen"} · step {draft.step + 1} of {STEPS.length} · saved{" "}
              {fmtDate(draft.savedAt)}
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Button onClick={() => setForm({ ...draft })}>Resume draft</Button>
              <Button
                variant="outline"
                className="border-foreground"
                onClick={() => {
                  discardDraft(flow);
                  toast("Draft discarded.");
                }}
              >
                Discard draft
              </Button>
            </div>
          </div>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button size="lg" className="h-11" onClick={() => setForm(blank(flow))}>
            Start {draft ? "a new" : "sample"} application
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
        <DemoNote className="mt-6">
          Applicant details are locked fictional examples. The demonstration does not accept real
          personal details, files or contact information.
        </DemoNote>
      </section>
    );
  }

  const step = form.step;
  const set = (patch: Partial<Form>) => {
    setError("");
    setForm({ ...form, ...patch });
  };

  const validate = (): string => {
    if (step === 0 && !form.category) return "Choose a category to continue.";
    if (step === 1 && form.statement.trim().length < 40)
      return "Enter a supporting statement of at least 40 characters.";
    if (step === 2 && form.supporters.length < MIN_SUPPORTERS)
      return `Select at least ${MIN_SUPPORTERS} sample supporters.`;
    if (step === 3 && form.documents.length < 1) return "Attach at least one mock document.";
    if (step === 4 && !confirmed) return "Confirm that you understand this is a simulated submission.";
    return "";
  };

  const next = () => {
    const e = validate();
    if (e) return setError(e);
    if (step === 4) {
      setSubmittedId(submitApplication(form));
      setForm(null);
      setConfirmed(false);
      return;
    }
    set({ step: step + 1 });
  };

  const toggle = (list: string[], v: string) =>
    list.includes(v) ? list.filter((x) => x !== v) : [...list, v];

  return (
    <section aria-labelledby="wizard-title" className="min-w-0 border border-foreground bg-card">
      <div className="border-b border-border p-5 sm:px-8">
        <p className="eyebrow text-teal">
          {FLOW_TITLE[flow]} · step {step + 1} of {STEPS.length}
        </p>
        <h2 id="wizard-title" className="mt-2 font-display text-3xl">
          {STEPS[step]}
        </h2>
        <ol className="mt-4 flex gap-1.5" aria-hidden="true">
          {STEPS.map((s, i) => (
            <li key={s} className={cn("h-1.5 flex-1", i <= step ? "bg-foreground" : "bg-border")} />
          ))}
        </ol>
      </div>

      <div className="space-y-5 p-5 sm:p-8">
        {step === 0 ? (
          <fieldset>
            <legend className="mb-3 font-medium">
              {flow === "membership" ? "Membership category" : "Registration award"}
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {categories.map((c) => (
                <label
                  key={c.id}
                  className="flex cursor-pointer items-start gap-3 border border-input bg-background p-4 has-checked:border-foreground has-checked:bg-brand-soft has-focus-visible:outline-3 has-focus-visible:outline-ring"
                >
                  <input
                    type="radio"
                    name="category"
                    className="mt-1 size-4 accent-[var(--foreground)]"
                    checked={form.category === c.id}
                    onChange={() => set({ category: c.id })}
                  />
                  <span>
                    <span className="block font-display text-xl">{c.id}</span>
                    <span className="text-sm text-muted-foreground">{c.sub}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Eligibility wording for each option would be supplied by SRP; none is invented here.
            </p>
          </fieldset>
        ) : null}

        {step === 1 ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["Applicant name", DEMO_MEMBER.name],
                ["Email", DEMO_MEMBER.email],
                ["Employer", DEMO_MEMBER.employer],
                ["Member number", DEMO_MEMBER.memberNo],
              ].map(([label, value]) => (
                <div key={label} className="space-y-1.5">
                  <Label htmlFor={`f-${label}`}>{label} (locked sample)</Label>
                  <Input id={`f-${label}`} value={value} readOnly className="bg-muted" />
                </div>
              ))}
            </div>
            <Pick
              id="specialism"
              label="Area of practice"
              value={form.specialism}
              onChange={(v) => set({ specialism: v })}
              options={SPECIALISMS.map((s) => ({ value: s, label: s }))}
              className="sm:max-w-xs"
            />
            <div className="space-y-1.5">
              <Label htmlFor="statement">Supporting statement (fictional example, editable)</Label>
              <Textarea
                id="statement"
                rows={5}
                value={form.statement}
                onChange={(e) => set({ statement: e.target.value })}
                aria-describedby="statement-help"
                className="bg-background"
              />
              <p id="statement-help" className="text-sm text-muted-foreground">
                {form.statement.trim().length} characters · minimum 40. Please keep this fictional.
              </p>
            </div>
          </>
        ) : null}

        {step === 2 ? (
          <fieldset className="space-y-3">
            <legend className="font-medium">Select at least {MIN_SUPPORTERS} sample supporters</legend>
            {SUPPORTERS.map((s, i) => (
              <div key={s} className="flex items-center gap-3 border border-input bg-background p-4">
                <Checkbox
                  id={`sup-${i}`}
                  checked={form.supporters.includes(s)}
                  onCheckedChange={() => set({ supporters: toggle(form.supporters, s) })}
                />
                <Label htmlFor={`sup-${i}`} className="cursor-pointer font-normal">
                  {s}
                </Label>
              </div>
            ))}
            <DemoNote>No supporter is contacted. In a live service each supporter would receive a secure request.</DemoNote>
          </fieldset>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <p className="font-medium">Attach mock supporting documents</p>
            <div className="flex flex-wrap gap-2">
              {MOCK_DOCUMENTS.filter((d) => !form.documents.includes(d)).map((d) => (
                <Button key={d} variant="outline" size="sm" className="h-9 border-foreground" onClick={() => set({ documents: [...form.documents, d] })}>
                  <Paperclip aria-hidden="true" />
                  Attach {d}
                </Button>
              ))}
            </div>
            {form.documents.length === 0 ? (
              <EmptyState title="No mock documents attached">Use a button above to add a sample filename.</EmptyState>
            ) : (
              <ul className="divide-y divide-border border border-input">
                {form.documents.map((d) => (
                  <li key={d} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-background p-3">
                    <span className="flex min-w-0 items-center gap-2 font-mono text-sm">
                      <FileText className="size-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{d}</span>
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => set({ documents: form.documents.filter((x) => x !== d) })} aria-label={`Remove ${d}`}>
                      <X aria-hidden="true" /> Remove
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            <DemoNote>Mock attachments are filenames only. No file is selected, read, uploaded or stored.</DemoNote>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-5">
            <dl className="grid gap-x-6 gap-y-4 border-y border-border py-5 sm:grid-cols-2">
              {[
                ["Workflow", FLOW_TITLE[flow]],
                ["Category", form.category],
                ["Applicant", DEMO_MEMBER.name],
                ["Area of practice", form.specialism],
                ["Supporters", form.supporters.join("; ")],
                ["Mock documents", form.documents.join("; ")],
              ].map(([k, v]) => (
                <div key={k} className="min-w-0">
                  <dt className="eyebrow text-muted-foreground">{k}</dt>
                  <dd className="mt-1 break-words">{v}</dd>
                </div>
              ))}
              <div className="sm:col-span-2">
                <dt className="eyebrow text-muted-foreground">Statement</dt>
                <dd className="mt-1">{form.statement}</dd>
              </div>
            </dl>
            <div className="flex items-start gap-3">
              <Checkbox id="confirm-sim" checked={confirmed} onCheckedChange={(v) => { setConfirmed(v === true); setError(""); }} className="mt-0.5" />
              <Label htmlFor="confirm-sim" className="cursor-pointer leading-snug font-normal">
                I understand this is a simulated submission and nothing is sent to SRP.
              </Label>
            </div>
          </div>
        ) : null}

        <FormError>{error}</FormError>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border p-5 sm:px-8">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="border-foreground" disabled={step === 0} onClick={() => set({ step: step - 1 })}>
            <ArrowLeft aria-hidden="true" /> Back
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              saveDraft(form);
              setForm(null);
              toast.success("Draft saved in this browser. Resume it at any time.");
            }}
          >
            <Save aria-hidden="true" /> Save draft and exit
          </Button>
        </div>
        <Button onClick={next} className="h-10 px-5">
          {step === 4 ? "Submit (simulated)" : "Continue"}
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
}
