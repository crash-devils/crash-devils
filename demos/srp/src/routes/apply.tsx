import { createFileRoute } from "@tanstack/react-router";

import { ApplicationCentre } from "@/components/apply/ApplicationCentre";
import { SiteShell } from "@/components/site/SiteShell";
import type { Flow } from "@/lib/demo/types";

export const Route = createFileRoute("/apply")({
  validateSearch: (search: Record<string, unknown>): { flow?: Flow } =>
    search["flow"] === "registration" || search["flow"] === "membership"
      ? { flow: search["flow"] }
      : {},
  head: () => ({
    meta: [
      { title: "Application centre — SRP concept" },
      {
        name: "description",
        content:
          "Simulated membership and professional registration applications (CRadP, IRadP, TechRadP). Demonstration only.",
      },
      { property: "og:title", content: "Application centre — SRP concept" },
      {
        property: "og:description",
        content: "Simulated membership and professional registration workflows. Demonstration only.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ApplyPage,
});

function ApplyPage() {
  const { flow } = Route.useSearch();
  return (
    <SiteShell>
      <ApplicationCentre flow={flow ?? "membership"} />
    </SiteShell>
  );
}
