import { pageMetadata } from "@/shared/seo.mjs";
import CasesPage from "@/modules/CasesPage";

const title = "Software Development Case Studies";
const description =
  "Case studies from the Crash Devils team: security, connected TV, marketplaces, AdTech, digital health, HR tech and automotive products.";

export const metadata = pageMetadata({ title, description, path: "/cases" });

export default function Page() {
  return <CasesPage />;
}
