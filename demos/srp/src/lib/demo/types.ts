export type Role = "public" | "member" | "committee" | "admin";

export type AppStatus = "draft" | "submitted" | "in-review" | "requested-evidence" | "approved";
export type Flow = "membership" | "registration";

export interface Application {
  id: string;
  flow: Flow;
  category: string;
  applicant: string;
  specialism: string;
  statement: string;
  supporters: string[];
  documents: string[];
  status: AppStatus;
  updated: string;
}

export interface Draft {
  flow: Flow;
  step: number;
  category: string;
  specialism: string;
  statement: string;
  supporters: string[];
  documents: string[];
  savedAt: string;
}

export interface CpdEntry {
  id: string;
  date: string;
  title: string;
  type: string;
  hours: number;
  reflection: string;
}

export type Access = "public" | "members" | "committee";

export interface Resource {
  id: string;
  title: string;
  filename: string;
  category: string;
  keywords: string[];
  access: Access;
  date: string;
  summary: string;
}

export interface BookingLine {
  label: string;
  qty: number;
  unit: number;
}

export interface Booking {
  id: string;
  booker: string;
  organisation: string;
  delegates: number;
  lines: BookingLine[];
  discount: number;
  net: number;
  vat: number;
  total: number;
  created: string;
  attended: boolean;
  feedback: number | null;
  certificate: boolean;
}

export type AbstractStatus = "submitted" | "accepted" | "revisions-requested";

export interface AbstractSubmission {
  id: string;
  title: string;
  author: string;
  theme: string;
  format: string;
  summary: string;
  status: AbstractStatus;
  submitted: string;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  date: string;
  tag: string;
  published: boolean;
}

export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  detail: string;
}

export interface Declaration {
  year: number;
  submittedOn: string | null;
}

export interface DemoState {
  role: Role;
  applications: Application[];
  drafts: Draft[];
  cpd: CpdEntry[];
  declaration: Declaration;
  resources: Resource[];
  bookings: Booking[];
  abstracts: AbstractSubmission[];
  news: NewsItem[];
  audit: AuditEntry[];
  seq: number;
}

export interface RegistryEntry {
  id: string;
  surname: string;
  initials: string;
  body: string;
  award: "CRadP" | "IRadP" | "TechRadP";
  since: number;
}
