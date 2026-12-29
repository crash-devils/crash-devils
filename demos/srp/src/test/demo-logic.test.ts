import { describe, expect, it } from "vitest";

import {
  accessForRole,
  bookingsToCsv,
  calculateTotals,
  filterResources,
  searchRegistry,
} from "@/lib/demo/logic";
import { REGISTRY, seedState } from "@/lib/demo/seed";

describe("conference totals", () => {
  it("adds 20% VAT to the net amount", () => {
    const t = calculateTotals([{ label: "Ticket", qty: 2, unit: 100 }], [], false);
    expect(t.net).toBe(200);
    expect(t.vat).toBe(40);
    expect(t.total).toBe(240);
  });

  it("applies the 10% group discount to tickets only, from five delegates", () => {
    const tickets = [{ label: "Ticket", qty: 5, unit: 100 }];
    const extras = [{ label: "Dinner", qty: 5, unit: 50 }];
    const t = calculateTotals(tickets, extras, true);
    expect(t.discount).toBe(50);
    expect(t.net).toBe(700);
    expect(t.vat).toBe(140);
    expect(calculateTotals([{ label: "Ticket", qty: 4, unit: 100 }], [], true).discount).toBe(0);
    expect(calculateTotals(tickets, [], false).discount).toBe(0);
  });
});

describe("resource filtering by simulated role", () => {
  const all = seedState().resources;
  const none = { q: "", category: "", access: "", year: "" };

  it("lists only public records to the public role", () => {
    expect(accessForRole("public")).toEqual(["public"]);
    expect(filterResources(all, "public", none).every((r) => r.access === "public")).toBe(true);
  });

  it("hides committee records from members and shows them to committee", () => {
    expect(filterResources(all, "member", none).some((r) => r.access === "committee")).toBe(false);
    expect(filterResources(all, "committee", none).some((r) => r.access === "committee")).toBe(true);
    expect(filterResources(all, "admin", none).length).toBe(all.length);
  });

  it("matches title, filename or keyword", () => {
    const first = all[0];
    if (!first) throw new Error("seed is empty");
    const hits = filterResources(all, "admin", { ...none, q: first.filename.toUpperCase() });
    expect(hits.map((r) => r.id)).toContain(first.id);
  });
});

describe("registry search and export", () => {
  it("filters by surname, body and award together", () => {
    const hits = searchRegistry(REGISTRY, "test", "", "CRadP");
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((e) => e.award === "CRadP" && /test/i.test(e.surname))).toBe(true);
  });

  it("writes one CSV row per booking and quotes commas", () => {
    const bookings = seedState().bookings;
    const csv = bookingsToCsv(bookings);
    expect(csv.split("\n").length).toBe(bookings.length + 1);
    expect(csv).toContain('"Sample Organisation, North"');
  });
});
