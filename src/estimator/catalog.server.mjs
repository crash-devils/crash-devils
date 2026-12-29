const feature = (id, label, minHours, maxHours, description, extra = {})=>({
        id,
        label,
        kind: "feature",
        minHours,
        maxHours,
        description,
        clientFacing: extra.clientFacing ?? true,
        requires: extra.requires ?? [],
        protected: extra.protected ?? false,
        defaultPriority: extra.defaultPriority ?? "should",
        ...extra.scalable ? {
            scalable: extra.scalable
        } : {}
    });
export const CATALOG = [
    {
        id: "discovery",
        label: "Discovery & scoping",
        kind: "foundation",
        minHours: 8,
        maxHours: 16,
        description: "",
        clientFacing: false,
        requires: [],
        protected: true,
        defaultPriority: "must"
    },
    {
        id: "project_setup",
        label: "Project setup & architecture",
        kind: "foundation",
        minHours: 12,
        maxHours: 24,
        description: "",
        clientFacing: false,
        requires: [],
        protected: true,
        defaultPriority: "must"
    },
    {
        id: "deployment",
        label: "Deployment & release",
        kind: "foundation",
        minHours: 8,
        maxHours: 16,
        description: "",
        clientFacing: false,
        requires: [],
        protected: true,
        defaultPriority: "must"
    },
    feature("auth", "Sign-up & login", 8, 16, "Accounts, sign-in, password reset, social login.", {
        protected: true,
        defaultPriority: "must"
    }),
    feature("profile", "User profiles", 8, 16, "Profile pages and account settings.", {
        requires: [
            "auth"
        ]
    }),
    feature("payments", "Payments", 16, 32, "One-off checkout or payouts through a payment provider.", {
        requires: [
            "auth"
        ],
        defaultPriority: "must"
    }),
    feature("admin_panel", "Admin panel", 24, 60, "Back-office to manage users, content and operations.", {
        clientFacing: false,
        requires: [
            "auth"
        ]
    }),
    feature("messaging", "Messaging", 24, 60, "In-app chat or message threads between users.", {
        requires: [
            "auth"
        ],
        defaultPriority: "could"
    }),
    feature("notifications", "Notifications", 12, 24, "Email, push or in-app notifications.", {
        defaultPriority: "could"
    }),
    feature("ai_integration", "AI features", 16, 60, "Features powered by an AI model: chat, generation, summarising, matching, extraction."),
    feature("booking", "Booking & scheduling", 24, 60, "Availability, calendars, reservations, appointments.", {
        requires: [
            "auth"
        ],
        defaultPriority: "must"
    }),
    feature("crud_entity", "Core data & screens", 8, 20, "One main thing users create, list, view and edit (projects, tasks, listings, orders). Set quantity to the number of distinct main entities.", {
        defaultPriority: "must",
        scalable: {
            unit: "entity",
            maxQuantity: 8,
            additionalUnitFactor: 0.7
        }
    }),
    feature("marketplace_core", "Marketplace core", 40, 90, "Two-sided marketplace basics: supply and demand sides, listings, matching, order or request flow.", {
        requires: [
            "auth",
            "profile"
        ],
        defaultPriority: "must"
    }),
    feature("subscriptions", "Subscriptions & plans", 12, 28, "Recurring billing, plans, trials. Use together with payments.", {
        requires: [
            "payments"
        ]
    }),
    feature("roles_permissions", "Roles & permissions", 12, 28, "Several user roles or teams with different access.", {
        clientFacing: false,
        requires: [
            "auth"
        ],
        protected: true,
        defaultPriority: "must"
    }),
    feature("search_filters", "Search & filters", 12, 28, "Search, filtering and sorting across content."),
    feature("file_uploads", "File & media uploads", 8, 20, "Uploading and storing images, documents or other files."),
    feature("dashboard_analytics", "Dashboards & reports", 16, 40, "Charts, KPIs and reports for users or the business.", {
        defaultPriority: "could"
    }),
    feature("reviews_ratings", "Reviews & ratings", 10, 24, "Users rate or review each other or items.", {
        requires: [
            "auth"
        ],
        defaultPriority: "could"
    }),
    feature("maps_location", "Maps & location", 12, 30, "Maps, geolocation, distance-based search.", {
        defaultPriority: "could"
    }),
    feature("onboarding", "Onboarding flow", 8, 20, "Guided first-run setup for new users.", {
        requires: [
            "auth"
        ],
        defaultPriority: "could"
    }),
    feature("content_pages", "Content & marketing pages", 8, 24, "Landing page, static pages, simple blog or CMS-managed content."),
    feature("multi_language", "Multiple languages", 10, 24, "Interface available in more than one language.", {
        defaultPriority: "could"
    }),
    feature("third_party_integration", "Third-party integrations", 8, 24, "Connecting an external system or API (CRM, calendar, accounting, shipping). Set quantity to the number of distinct systems, not counting payments or AI.", {
        clientFacing: false,
        scalable: {
            unit: "integration",
            maxQuantity: 6,
            additionalUnitFactor: 0.8
        }
    }),
    {
        id: "mobile_app",
        label: "Mobile app (iOS & Android)",
        kind: "platform",
        minHours: 40,
        maxHours: 80,
        description: "",
        clientFacing: false,
        requires: [],
        protected: true,
        defaultPriority: "must"
    }
];
export const OVERHEADS = {
    design: {
        label: "UX/UI design",
        minPct: 0.12,
        maxPct: 0.2,
        floorHours: 12,
        factorByDesignStatus: {
            none: 1,
            partial: 0.6,
            ready: 0.3
        }
    },
    qa: {
        label: "Testing & QA",
        minPct: 0.12,
        maxPct: 0.18,
        floorHours: 8
    },
    projectManagement: {
        label: "Project management",
        minPct: 0.1,
        maxPct: 0.15,
        floorHours: 8
    },
    crossPlatformParity: {
        label: "Web + mobile parity",
        minPct: 0.2,
        maxPct: 0.35
    },
    uncertaintyByClarity: {
        high: 0.05,
        medium: 0.12,
        low: 0.22
    }
};
export const RAPID_DELIVERY = {
    minReductionPct: 40,
    discovery: {
        label: "Compact discovery & scoping",
        minHours: 6,
        maxHours: 10
    },
    designFactor: 0.75,
    projectManagement: {
        minPct: 0.08,
        maxPct: 0.12
    }
};
export const COMPLEXITY_BANDS = {
    low: {
        from: 0,
        to: 0.35
    },
    medium: {
        from: 0.2,
        to: 0.75
    },
    high: {
        from: 0.55,
        to: 1
    }
};
export const TIMELINE = {
    fastHoursPerWeek: 75,
    slowHoursPerWeek: 50,
    minWeeks: 3,
    maxDefensibleHours: 1400
};
export const ALTERNATIVES = {
    discoveryPrototype: {
        minHours: 30,
        maxHours: 60
    }
};
export const CATALOG_BY_ID = new Map(CATALOG.map((m)=>[
        m.id,
        m
    ]));
export const FEATURE_MODULES = CATALOG.filter((m)=>m.kind === "feature");
export const FEATURE_IDS = FEATURE_MODULES.map((m)=>m.id);
export const STARTING_PRICE = {
    shareOfLowerEstimate: 0.8
};
