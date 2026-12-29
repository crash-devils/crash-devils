import { createFileRoute } from "@tanstack/react-router";

import { MySrpApp, MYSRP_TABS, type MySrpTab } from "@/components/mysrp/MySrpApp";

export const Route = createFileRoute("/mysrp")({
  validateSearch: (search: Record<string, unknown>): { tab?: MySrpTab } => {
    const tab = MYSRP_TABS.find((t) => t.id === search["tab"]);
    return tab ? { tab: tab.id } : {};
  },
  head: () => ({
    meta: [
      { title: "MySRP demo member area — SRP concept" },
      {
        name: "description",
        content:
          "Simulated member area with synthetic profile, CPD record, annual declaration, bookings and certificates. No real sign-in.",
      },
      { property: "og:title", content: "MySRP demo member area — SRP concept" },
      { property: "og:description", content: "Simulated member area. Demonstration only." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MySrpPage,
});

function MySrpPage() {
  const { tab } = Route.useSearch();
  return <MySrpApp tab={tab ?? "overview"} />;
}
