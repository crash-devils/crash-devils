import CasesPage from "@/modules/CasesPage";

const title = "Cases";
const description =
  "Case studies from the Crash Devils team: security, connected TV, marketplaces, AdTech, digital health, HR tech and automotive products.";

export const metadata = {
  title,
  description,
  alternates: { canonical: "/cases" },
  openGraph: { title: "Cases | Crash Devils", description, url: "/cases", siteName: "Crash Devils", type: "website" },
  twitter: { card: "summary_large_image", title: "Cases | Crash Devils", description },
};

export default function Page() {
  return <CasesPage />;
}
