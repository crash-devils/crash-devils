import { pageMetadata } from "@/shared/seo.mjs";

export const SERVICES = [
  {
    slug: "mvp-development",
    name: "Rapid MVP development",
    summary: "Build the smallest useful version of your product, test it with real users and start the next release with real feedback.",
  },
  {
    slug: "web-development",
    name: "Web & SaaS development",
    seoTitle: "Web Application & SaaS Development Services",
    headline: "Web products built to solve real problems.",
    summary: "Launch a SaaS platform, marketplace, customer portal or internal tool — without paying for features you do not need.",
    deliverables: [
      ["Customer-facing applications", "Responsive web apps, dashboards, booking flows, marketplaces and SaaS products."],
      ["Backend and integrations", "APIs, authentication, payment flows, databases and third-party services."],
      ["Launch & iteration", "Essential testing, deployment and a practical plan for the next release."],
    ],
    scope: "Start with the workflows that bring value. We agree on the first release, prioritise integrations and validate critical user journeys before adding more functionality.",
    faq: [
      ["Can you build on our existing stack?", "Yes. We review your code, dependencies and architecture to see what can be reused before agreeing on scope."],
      ["Do you build marketplaces and SaaS platforms?", "Yes. We define essential roles, payments, workflows and back-office tools around your business model."],
    ],
    cases: ["job-devils", "fiverr", "wellnessliving"],
  },
  {
    slug: "mobile-development",
    name: "Mobile app development",
    seoTitle: "Mobile App Development for iOS & Android",
    headline: "A mobile app people can actually use.",
    summary: "Turn your idea into an iOS and Android product, with the right architecture for your first release and a plan for what comes next.",
    deliverables: [
      ["Mobile-first user journeys", "Onboarding, accounts, booking, messaging, maps and other flows selected for your product."],
      ["Shared services", "Backend APIs, authentication, notifications and integrations as the agreed scope requires."],
      ["Release preparation", "Device testing, store submission preparation and support for launch."],
    ],
    scope: "Choose the platforms and crucial user flows first. We discuss cross-platform versus native development, permissions, device features and store requirements before committing to a plan.",
    faq: [
      ["Can we launch on both iOS and Android?", "Yes. We choose a suitable approach based on device features, performance needs and budget."],
      ["Can you publish our app to the stores?", "We can prepare releases and support submission. Store approval remains subject to each platform's review."],
    ],
    cases: ["car-devils", "health"],
  },
  {
    slug: "ai-development",
    name: "AI integration & automation",
    seoTitle: "AI Integration, Agent & Automation Development",
    headline: "Make AI useful inside your product.",
    summary: "Build AI-powered workflows, assistants and integrations around specific business outcomes — not AI for the sake of AI.",
    deliverables: [
      ["AI assistants & agents", "Conversational interfaces, structured outputs and workflows that guide users through practical tasks."],
      ["Document & data workflows", "Extract relevant information, classify content and connect AI to existing tools and services."],
      ["Production safeguards", "Evaluate output quality, protect credentials, set usage limits and handle uncertain results."],
    ],
    scope: "We begin with a concrete task, representative examples and a definition of acceptable results. We select the model and architecture based on reliability, latency, operating costs and the product's needs.",
    faq: [
      ["Can you integrate AI into an existing product?", "Yes. We identify a useful workflow and agree on how it connects to existing data and services."],
      ["Can AI outputs be guaranteed to be correct?", "No model is infallible. We use validation, testing, clear limitations and human review where the workflow needs it."],
    ],
    cases: ["adtech", "wellnessliving"],
  },
  {
    slug: "product-development",
    name: "Product development & growth",
    seoTitle: "Software Product Development & Engineering Support",
    headline: "Keep shipping after the first release.",
    summary: "Improve an existing product, deliver new features and keep technical debt from slowing down your business.",
    deliverables: [
      ["New features and releases", "Prioritise a backlog around customer needs and ship useful improvements in manageable increments."],
      ["Technical improvements", "Review performance, code quality, integrations and architecture. Fix the issues that matter to your product."],
      ["Ongoing engineering", "Agree on delivery cadence, ownership, QA, documentation and maintenance needs."],
    ],
    scope: "We review your current product, priorities and technical constraints, then agree on a focused release or ongoing collaboration. You do not need to rebuild a product simply to improve it.",
    faq: [
      ["Can you take over an existing codebase?", "Yes, subject to a review of the repository, documentation, access and technical risks."],
      ["Can we work together after an MVP?", "Yes. We can plan follow-up releases and allocate engineering capacity as your product grows."],
    ],
    cases: ["playworks", "gambit", "wellnessliving"],
  },
];

export const servicePath = (service) => "/" + service.slug;

export function serviceMetadata(service) {
  return pageMetadata({ title: service.seoTitle || service.name, description: service.summary, path: servicePath(service) });
}
