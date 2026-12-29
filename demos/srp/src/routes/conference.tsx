import { createFileRoute } from "@tanstack/react-router";

import { ConferenceSite, CONFERENCE_VIEWS, type ConferenceView } from "@/components/conference/ConferenceSite";

export const Route = createFileRoute("/conference")({
  validateSearch: (search: Record<string, unknown>): { view?: ConferenceView } => {
    const view = CONFERENCE_VIEWS.find((v) => v.id === search["view"]);
    return view ? { view: view.id } : {};
  },
  head: () => ({
    meta: [
      { title: "Annual Conference 2027 microsite — SRP concept" },
      {
        name: "description",
        content:
          "Concept microsite for the SRP Annual Conference, 11–13 May 2027, Bournemouth International Centre. Illustrative programme, prices and simulated booking.",
      },
      { property: "og:title", content: "Annual Conference 2027 microsite — SRP concept" },
      { property: "og:description", content: "Illustrative programme and simulated booking. Demonstration only." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ConferencePage,
});

function ConferencePage() {
  const { view } = Route.useSearch();
  return <ConferenceSite view={view ?? "overview"} />;
}
