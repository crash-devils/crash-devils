import type {
  Access,
  AppStatus,
  Booking,
  BookingLine,
  RegistryEntry,
  Resource,
  Role,
} from "./types";

/** Illustrative UK standard VAT rate used throughout the demonstration. */
export const VAT_RATE = 0.2;
/** Illustrative group rule: bookings of five or more delegates receive 10% off tickets. */
export const GROUP_MIN = 5;
export const GROUP_DISCOUNT = 0.1;

const round2 = (n: number) => Math.round(n * 100) / 100;

export function lineTotal(lines: BookingLine[]): number {
  return round2(lines.reduce((sum, l) => sum + l.qty * l.unit, 0));
}

export interface Totals {
  ticketSubtotal: number;
  extrasSubtotal: number;
  discount: number;
  net: number;
  vat: number;
  total: number;
  groupApplied: boolean;
}

/** Group discount applies to tickets only; VAT is charged on the discounted net. */
export function calculateTotals(
  tickets: BookingLine[],
  extras: BookingLine[],
  groupBooking: boolean,
): Totals {
  const ticketSubtotal = lineTotal(tickets);
  const extrasSubtotal = lineTotal(extras);
  const delegates = tickets.reduce((n, l) => n + l.qty, 0);
  const groupApplied = groupBooking && delegates >= GROUP_MIN;
  const discount = groupApplied ? round2(ticketSubtotal * GROUP_DISCOUNT) : 0;
  const net = round2(ticketSubtotal + extrasSubtotal - discount);
  const vat = round2(net * VAT_RATE);
  return {
    ticketSubtotal,
    extrasSubtotal,
    discount,
    net,
    vat,
    total: round2(net + vat),
    groupApplied,
  };
}

/** Which access scopes each simulated role lists. A filter for the demo, not a security control. */
export function accessForRole(role: Role): Access[] {
  if (role === "public") return ["public"];
  if (role === "member") return ["public", "members"];
  return ["public", "members", "committee"];
}

export interface ResourceQuery {
  q: string;
  category: string;
  access: string;
  year: string;
}

export function filterResources(all: Resource[], role: Role, query: ResourceQuery): Resource[] {
  const allowed = accessForRole(role);
  const q = query.q.trim().toLowerCase();
  return all
    .filter((r) => allowed.includes(r.access))
    .filter((r) => !query.category || r.category === query.category)
    .filter((r) => !query.access || r.access === query.access)
    .filter((r) => !query.year || r.date.startsWith(query.year))
    .filter(
      (r) =>
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.filename.toLowerCase().includes(q) ||
        r.keywords.some((k) => k.toLowerCase().includes(q)),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function paginate<T>(items: T[], page: number, size: number) {
  const pages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, page), pages);
  return { pages, current, slice: items.slice((current - 1) * size, current * size) };
}

export const STATUS_ORDER: AppStatus[] = [
  "draft",
  "submitted",
  "in-review",
  "requested-evidence",
  "approved",
];

export const STATUS_LABEL: Record<AppStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  "in-review": "In review",
  "requested-evidence": "Evidence requested",
  approved: "Approved",
};

export function searchRegistry(
  all: RegistryEntry[],
  surname: string,
  body: string,
  award: string,
): RegistryEntry[] {
  const s = surname.trim().toLowerCase();
  return all.filter(
    (e) =>
      (!s || e.surname.toLowerCase().includes(s)) &&
      (!body || e.body === body) &&
      (!award || e.award === award),
  );
}

const csvCell = (v: string | number | boolean) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function bookingsToCsv(bookings: Booking[]): string {
  const head = [
    "Reference",
    "Booker (synthetic)",
    "Organisation (synthetic)",
    "Delegates",
    "Net GBP",
    "VAT GBP",
    "Total GBP",
    "Attended",
    "Certificate issued",
    "Created",
  ];
  const rows = bookings.map((b) =>
    [
      b.id,
      b.booker,
      b.organisation,
      b.delegates,
      b.net.toFixed(2),
      b.vat.toFixed(2),
      b.total.toFixed(2),
      b.attended ? "Yes" : "No",
      b.certificate ? "Yes" : "No",
      b.created,
    ]
      .map(csvCell)
      .join(","),
  );
  return [head.join(","), ...rows].join("\n");
}

export const gbp = (n: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(n);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Formats an ISO date (YYYY-MM-DD…) as "3 Mar 2026" without locale or time-zone drift. */
export function fmtDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  const month = MONTHS[Number(m) - 1] ?? "";
  return `${Number(d)} ${month} ${y}`;
}
