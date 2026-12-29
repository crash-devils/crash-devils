import { createFileRoute } from "@tanstack/react-router";

import { ResourceLibrary, type ResourceSearch } from "@/components/resources/ResourceLibrary";
import { SiteShell } from "@/components/site/SiteShell";

const text = (v: unknown) => (typeof v === "string" && v.length > 0 ? v.slice(0, 80) : undefined);

export const Route = createFileRoute("/resources")({
  validateSearch: (search: Record<string, unknown>): ResourceSearch => {
    const out: ResourceSearch = {};
    const q = text(search["q"]);
    const cat = text(search["cat"]);
    const access = text(search["access"]);
    const year = text(search["year"]);
    const page = Number(search["page"]);
    if (q) out.q = q;
    if (cat) out.cat = cat;
    if (access) out.access = access;
    if (year) out.year = year;
    if (Number.isInteger(page) && page > 1) out.page = page;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Resource library — SRP concept" },
      {
        name: "description",
        content:
          "Search sample resources by name, keyword, date and access scope, with a simulated role switch. Demonstration only.",
      },
      { property: "og:title", content: "Resource library — SRP concept" },
      { property: "og:description", content: "Sample resource records with search and filters. Demonstration only." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResourcesPage,
});

function ResourcesPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <SiteShell>
      <ResourceLibrary
        search={search}
        onSearch={(next) => void navigate({ to: ".", search: next, replace: true, resetScroll: false })}
      />
    </SiteShell>
  );
}
