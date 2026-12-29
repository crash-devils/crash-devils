import Estimator from "@/modules/MvpEstimator/Estimator";
import { pageMetadata } from "@/shared/seo.mjs";
export const metadata = pageMetadata({ title: "AI MVP Cost Calculator — Estimate Your MVP in EUR", description: "Describe your idea or upload requirements and get an AI-powered preliminary MVP estimate in euros, product scope and realistic budget options. No email required.", path: "/mvp-calculator" });
export default function MVPReceipt(){return <Estimator/>;}
