import { createFileRoute } from "@tanstack/react-router";

import { AdminWorkspace, ADMIN_TABS, type AdminTab } from "@/components/admin/AdminWorkspace";

export const Route = createFileRoute("/admin")({
  validateSearch: (search: Record<string, unknown>): { tab?: AdminTab } => {
    const tab = ADMIN_TABS.find((t) => t.id === search["tab"]);
    return tab ? { tab: tab.id } : {};
  },
  head: () => ({
    meta: [
      { title: "Admin workspace (simulated) — SRP concept" },
      {
        name: "description",
        content:
          "Simulated admin workspace: application review, document management, event bookings, audit log and content editing with synthetic data.",
      },
      { property: "og:title", content: "Admin workspace (simulated) — SRP concept" },
      { property: "og:description", content: "Simulated admin workspace with synthetic data. Demonstration only." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { tab } = Route.useSearch();
  return <AdminWorkspace tab={tab ?? "overview"} />;
}
