import { createFileRoute } from "@tanstack/react-router";

import { RpcSite } from "@/components/rpc/RpcSite";

export const Route = createFileRoute("/rpc")({
  head: () => ({
    meta: [
      { title: "Radiation Protection Council concept subsite — SRP concept" },
      {
        name: "description",
        content:
          "Concept subsite with a fictional register search for CRadP, IRadP and TechRadP. Not the official register.",
      },
      { property: "og:title", content: "Radiation Protection Council concept subsite" },
      { property: "og:description", content: "Fictional register search. Not the official register." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RpcSite,
});
