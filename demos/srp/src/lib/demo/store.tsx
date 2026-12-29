import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { DEMO_MEMBER, seedState } from "./seed";
import type {
  AbstractStatus,
  AbstractSubmission,
  AppStatus,
  Booking,
  CpdEntry,
  DemoState,
  Draft,
  Flow,
  NewsItem,
  Resource,
  Role,
} from "./types";

const STORAGE_KEY = "crashdevils-srp-concept-demo-v1";
const ADMIN = "Demo Administrator";
const today = () => new Date().toISOString().slice(0, 10);

function audit(s: DemoState, actor: string, action: string, detail: string): DemoState {
  const seq = s.seq + 1;
  return {
    ...s,
    seq,
    audit: [
      { id: `AUD-${String(seq).padStart(4, "0")}`, at: new Date().toISOString(), actor, action, detail },
      ...s.audit,
    ].slice(0, 200),
  };
}

export interface DemoApi {
  state: DemoState;
  setRole: (role: Role) => void;
  saveDraft: (draft: Omit<Draft, "savedAt">) => void;
  discardDraft: (flow: Flow) => void;
  submitApplication: (draft: Omit<Draft, "savedAt">) => string;
  setApplicationStatus: (id: string, status: AppStatus) => void;
  resubmitEvidence: (id: string) => void;
  addCpd: (entry: Omit<CpdEntry, "id">) => void;
  submitDeclaration: () => void;
  saveResource: (resource: Omit<Resource, "id">, id: string | null) => void;
  addBooking: (booking: Omit<Booking, "id" | "created" | "attended" | "feedback" | "certificate">) => string;
  patchBooking: (id: string, patch: Partial<Pick<Booking, "attended" | "feedback" | "certificate">>, actor: "admin" | "member", action: string) => void;
  addAbstract: (a: Omit<AbstractSubmission, "id" | "status" | "submitted">) => void;
  setAbstractStatus: (id: string, status: AbstractStatus) => void;
  saveNews: (item: Omit<NewsItem, "id">, id: string | null) => void;
  reset: () => void;
}

const DemoContext = createContext<DemoApi | null>(null);

function load(): DemoState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    const seed = seedState();
    const ok = (Object.keys(seed) as (keyof DemoState)[]).every((k) => parsed[k] !== undefined);
    return ok ? (parsed as DemoState) : null;
  } catch {
    return null;
  }
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(seedState);
  const [hydrated, setHydrated] = useState(false);

  // Local mock state only: restored from this browser after hydration, never sent anywhere.
  useEffect(() => {
    const saved = load();
    if (saved) setState(saved);
    setHydrated(true);
    document.documentElement.dataset["demoReady"] = "true";
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable: the demo still works for this visit */
    }
  }, [state, hydrated]);

  const nextSeq = state.seq + 1;

  const api = useMemo<DemoApi>(() => {
    const pad = (n: number) => String(n).padStart(4, "0");
    return {
      state,
      setRole: (role) => setState((s) => ({ ...s, role })),
      saveDraft: (draft) =>
        setState((s) =>
          audit(
            {
              ...s,
              drafts: [
                ...s.drafts.filter((d) => d.flow !== draft.flow),
                { ...draft, savedAt: new Date().toISOString() },
              ],
            },
            DEMO_MEMBER.name,
            "Application draft saved",
            `${draft.flow === "membership" ? "Membership" : "Professional registration"} draft at step ${draft.step + 1}`,
          ),
        ),
      discardDraft: (flow) =>
        setState((s) => ({ ...s, drafts: s.drafts.filter((d) => d.flow !== flow) })),
      submitApplication: (draft) => {
        const id = `DEMO-${draft.flow === "membership" ? "M" : "R"}-${pad(nextSeq)}`;
        setState((s) =>
          audit(
            {
              ...s,
              drafts: s.drafts.filter((d) => d.flow !== draft.flow),
              applications: [
                {
                  id,
                  flow: draft.flow,
                  category: draft.category,
                  applicant: DEMO_MEMBER.name,
                  specialism: draft.specialism,
                  statement: draft.statement,
                  supporters: draft.supporters,
                  documents: draft.documents,
                  status: "submitted",
                  updated: today(),
                },
                ...s.applications,
              ],
            },
            DEMO_MEMBER.name,
            "Application submitted (simulated)",
            `${id} · ${draft.category}`,
          ),
        );
        return id;
      },
      setApplicationStatus: (id, status) =>
        setState((s) =>
          audit(
            {
              ...s,
              applications: s.applications.map((a) =>
                a.id === id ? { ...a, status, updated: today() } : a,
              ),
            },
            ADMIN,
            "Application status changed",
            `${id} set to ${status}`,
          ),
        ),
      resubmitEvidence: (id) =>
        setState((s) =>
          audit(
            {
              ...s,
              applications: s.applications.map((a) =>
                a.id === id
                  ? {
                      ...a,
                      status: "in-review",
                      updated: today(),
                      documents: [...a.documents, "sample-additional-evidence_demo.pdf"],
                    }
                  : a,
              ),
            },
            DEMO_MEMBER.name,
            "Additional evidence attached (mock)",
            `${id} returned to In review`,
          ),
        ),
      addCpd: (entry) =>
        setState((s) =>
          audit(
            { ...s, cpd: [{ ...entry, id: `CPD-${pad(s.seq + 1)}` }, ...s.cpd] },
            DEMO_MEMBER.name,
            "CPD entry added",
            `${entry.title} · ${entry.hours} h`,
          ),
        ),
      submitDeclaration: () =>
        setState((s) =>
          audit(
            { ...s, declaration: { ...s.declaration, submittedOn: today() } },
            DEMO_MEMBER.name,
            "Annual CPD declaration made (simulated)",
            `Declaration year ${s.declaration.year}`,
          ),
        ),
      saveResource: (resource, id) =>
        setState((s) => {
          const rid = id ?? `RES-${pad(s.seq + 1)}`;
          const resources = id
            ? s.resources.map((r) => (r.id === id ? { ...resource, id } : r))
            : [{ ...resource, id: rid }, ...s.resources];
          return audit(
            { ...s, resources },
            ADMIN,
            id ? "Document metadata updated" : "Document record created",
            `${rid} · access ${resource.access}`,
          );
        }),
      addBooking: (booking) => {
        const id = `AC27-DEMO-${pad(nextSeq)}`;
        setState((s) =>
          audit(
            {
              ...s,
              bookings: [
                { ...booking, id, created: today(), attended: false, feedback: null, certificate: false },
                ...s.bookings,
              ],
            },
            DEMO_MEMBER.name,
            "Conference booking confirmed (simulated)",
            `${id} · ${booking.delegates} delegate(s)`,
          ),
        );
        return id;
      },
      patchBooking: (id, patch, actor, action) =>
        setState((s) =>
          audit(
            { ...s, bookings: s.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)) },
            actor === "admin" ? ADMIN : DEMO_MEMBER.name,
            action,
            id,
          ),
        ),
      addAbstract: (a) =>
        setState((s) =>
          audit(
            {
              ...s,
              abstracts: [
                { ...a, id: `ABS-${pad(s.seq + 1)}`, status: "submitted", submitted: today() },
                ...s.abstracts,
              ],
            },
            DEMO_MEMBER.name,
            "Abstract submitted (simulated)",
            a.title,
          ),
        ),
      setAbstractStatus: (id, status) =>
        setState((s) =>
          audit(
            { ...s, abstracts: s.abstracts.map((a) => (a.id === id ? { ...a, status } : a)) },
            ADMIN,
            "Abstract review decision",
            `${id} set to ${status}`,
          ),
        ),
      saveNews: (item, id) =>
        setState((s) => {
          const nid = id ?? `NEWS-${pad(s.seq + 1)}`;
          const news = id
            ? s.news.map((n) => (n.id === id ? { ...item, id } : n))
            : [{ ...item, id: nid }, ...s.news];
          return audit(
            { ...s, news },
            ADMIN,
            id ? "News item updated" : "News item created",
            `${nid} · ${item.published ? "published" : "draft"}`,
          );
        }),
      reset: () => setState(seedState()),
    };
  }, [state, nextSeq]);

  return <DemoContext.Provider value={api}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoApi {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}

export const ROLE_LABEL: Record<Role, string> = {
  public: "Public visitor",
  member: "Member",
  committee: "Committee member",
  admin: "Administrator",
};


