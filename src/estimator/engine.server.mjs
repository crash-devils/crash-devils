import { CATALOG_BY_ID, COMPLEXITY_BANDS, OVERHEADS, RAPID_DELIVERY, TIMELINE } from "./catalog.server.mjs";
import { DISCLAIMER, HEURISTICS_NOTE, STARTING_PRICE_NOTE } from "./contracts.mjs";
const FOUNDATION_IDS = [
    "discovery",
    "project_setup",
    "deployment"
];
export function normalizeSelection(input) {
    const merged = new Map();
    for (const item of input.modules){
        const module = CATALOG_BY_ID.get(item.id);
        if (!module || module.kind !== "feature") continue;
        const maxQuantity = module.scalable?.maxQuantity ?? 1;
        const quantity = Math.min(Math.max(1, Math.trunc(item.quantity)), maxQuantity);
        const existing = merged.get(item.id);
        if (!existing) {
            merged.set(item.id, {
                ...item,
                quantity
            });
        } else {
            merged.set(item.id, {
                ...existing,
                quantity: Math.max(existing.quantity, quantity),
                phase: existing.phase === "mvp" || item.phase === "mvp" ? "mvp" : "later"
            });
        }
    }
    // A selected feature cannot ship without its required access/data capabilities.
    for (const item of merged.values()) {
      if (item.phase !== "mvp") continue;
      for (const id of CATALOG_BY_ID.get(item.id)?.requires ?? []) {
        const dependency = merged.get(id);
        if (!dependency) merged.set(id, {id, complexity:"medium", quantity:1, phase:"mvp", note:"Required for the core workflow."});
        else if (dependency.phase !== "mvp") merged.set(id, {...dependency, phase:"mvp"});
      }
    }
    // A dependency promoted after its original iteration must also get its own prerequisites.
    let changed = true;
    while (changed) {
      changed = false;
      for (const item of merged.values()) if (item.phase === "mvp") {
        for (const id of CATALOG_BY_ID.get(item.id)?.requires ?? []) {
          const dep = merged.get(id);
          if (!dep || dep.phase !== "mvp") {
            merged.set(id, {...(dep ?? {id, complexity:"medium",quantity:1,note:"Required for the core workflow."}), phase:"mvp"});
            changed = true;
          }
        }
      }
    }
    const platforms = Array.from(new Set(input.platforms));
    return {
        modules: Array.from(merged.values()),
        platforms: platforms.length > 0 ? platforms : [
            "web"
        ],
        designStatus: input.designStatus,
        clarity: input.clarity,
        approach: input.approach === "rapid" ? "rapid" : "standard"
    };
}
export function moduleHours(module, complexity, quantity) {
    const span = module.maxHours - module.minHours;
    const band = COMPLEXITY_BANDS[complexity];
    const factor = module.scalable ? 1 + (quantity - 1) * module.scalable.additionalUnitFactor : 1;
    return {
        min: Math.round((module.minHours + span * band.from) * factor),
        max: Math.round((module.minHours + span * band.to) * factor)
    };
}
function sum(lines) {
    return lines.reduce((acc, l)=>({
            min: acc.min + l.minHours,
            max: acc.max + l.maxHours
        }), {
        min: 0,
        max: 0
    });
}
export function roundInvestment(min, max) {
    const step = max < 10_000 ? 500 : max < 40_000 ? 1_000 : 2_500;
    const lo = Math.max(step, Math.floor(min / step) * step);
    let hi = Math.ceil(max / step) * step;
    if (hi <= lo) hi = lo + step;
    return {
        min: lo,
        max: hi
    };
}
export function roundUpPrice(amount) {
    const step = amount < 10_000 ? 100 : 500;
    return Math.max(step, Math.ceil(amount / step) * step);
}
export function scopeStartingPrice(internal) {
    return roundUpPrice(internal.rawCost.min);
}
export function computeEstimate(rawSelection, config) {
    const selection = normalizeSelection(rawSelection);
    const rapid = selection.approach === "rapid";
    const lines = [];
    const later = [];
    for (const id of FOUNDATION_IDS){
        const module = CATALOG_BY_ID.get(id);
        if (!module) continue;
        const lean = rapid && id === "discovery" ? RAPID_DELIVERY.discovery : null;
        lines.push({
            id,
            label: lean?.label ?? module.label,
            group: "foundation",
            minHours: lean?.minHours ?? module.minHours,
            maxHours: lean?.maxHours ?? module.maxHours,
            note: ""
        });
    }
    const featureLines = [];
    let clientFacing = {
        min: 0,
        max: 0
    };
    for (const item of selection.modules){
        const module = CATALOG_BY_ID.get(item.id);
        if (!module) continue;
        const label = module.scalable && item.quantity > 1 ? `${module.label} (${item.quantity})` : module.label;
        if (item.phase === "later") {
            later.push({
                id: module.id,
                label,
                note: item.note
            });
            continue;
        }
        const hours = moduleHours(module, item.complexity, item.quantity);
        featureLines.push({
            id: module.id,
            label,
            group: "feature",
            minHours: hours.min,
            maxHours: hours.max,
            note: item.note
        });
        if (module.clientFacing) clientFacing = {
            min: clientFacing.min + hours.min,
            max: clientFacing.max + hours.max
        };
    }
    const platformLines = [];
    if (selection.platforms.includes("mobile")) {
        const mobile = CATALOG_BY_ID.get("mobile_app");
        if (mobile) {
            platformLines.push({
                id: mobile.id,
                label: mobile.label,
                group: "platform",
                minHours: mobile.minHours,
                maxHours: mobile.maxHours,
                note: ""
            });
        }
        if (selection.platforms.includes("web")) {
            const parity = OVERHEADS.crossPlatformParity;
            platformLines.push({
                id: "cross_platform_parity",
                label: parity.label,
                group: "platform",
                minHours: Math.round(clientFacing.min * parity.minPct),
                maxHours: Math.round(clientFacing.max * parity.maxPct),
                note: ""
            });
        }
    }
    const base = sum([
        ...featureLines,
        ...platformLines
    ]);
    const designFactor = OVERHEADS.design.factorByDesignStatus[selection.designStatus];
    const pct = (o, factor = 1)=>({
            min: Math.round(Math.max(o.floorHours, base.min * o.minPct) * factor),
            max: Math.round(Math.max(o.floorHours, base.max * o.maxPct) * factor)
        });
    const design = pct(OVERHEADS.design, designFactor * (rapid ? RAPID_DELIVERY.designFactor : 1));
    const qa = pct(OVERHEADS.qa);
    const pm = pct(rapid ? {
        ...RAPID_DELIVERY.projectManagement,
        floorHours: OVERHEADS.projectManagement.floorHours
    } : OVERHEADS.projectManagement);
    const deliveryLines = [
        {
            id: "design",
            label: OVERHEADS.design.label,
            group: "delivery",
            minHours: design.min,
            maxHours: design.max,
            note: ""
        },
        {
            id: "qa",
            label: OVERHEADS.qa.label,
            group: "delivery",
            minHours: qa.min,
            maxHours: qa.max,
            note: ""
        },
        {
            id: "project_management",
            label: OVERHEADS.projectManagement.label,
            group: "delivery",
            minHours: pm.min,
            maxHours: pm.max,
            note: ""
        }
    ];
    const all = [
        ...lines,
        ...featureLines,
        ...platformLines,
        ...deliveryLines
    ];
    const subtotal = sum(all);
    const uncertaintyPct = OVERHEADS.uncertaintyByClarity[selection.clarity];
    const totalHours = {
        min: subtotal.min,
        max: Math.round(subtotal.max * (1 + uncertaintyPct))
    };
    const rawCost = {
        min: totalHours.min * config.sellRateEur,
        max: totalHours.max * config.sellRateEur
    };
    const timelineDefensible = selection.clarity !== "low" && totalHours.max <= TIMELINE.maxDefensibleHours && featureLines.length > 0;
    const timelineWeeks = timelineDefensible ? {
        min: Math.max(TIMELINE.minWeeks, Math.ceil(totalHours.min / TIMELINE.fastHoursPerWeek)),
        max: Math.max(TIMELINE.minWeeks + 1, Math.ceil(totalHours.max / TIMELINE.slowHoursPerWeek))
    } : null;
    return {
        lines: all,
        later,
        baseHours: base,
        uncertaintyPct,
        totalHours,
        sellRateEur: config.sellRateEur,
        rawCost,
        investment: roundInvestment(rawCost.min, rawCost.max),
        timelineWeeks,
        clarity: selection.clarity
    };
}
function sizeOf(line) {
    const mid = (line.minHours + line.maxHours) / 2;
    return mid <= 14 ? "S" : mid <= 32 ? "M" : mid <= 64 ? "L" : "XL";
}
const STANDARD_EXCLUSIONS = [
    "Third-party fees such as hosting, payment processing, AI usage and app store accounts",
    "Content, copywriting, translations and migration of existing data",
    "Post-launch maintenance, support and marketing",
    "Legal, security or compliance audits and certifications"
];
export function toPublicEstimate(internal, rawSelection, text, startingPrice) {
    const selection = normalizeSelection(rawSelection);
    const drivers = internal.lines.filter((l)=>l.group === "feature" || l.group === "platform").sort((a, b)=>b.maxHours - a.maxHours).slice(0, 3).map((l)=>l.label);
    if (selection.clarity === "low") drivers.push("Open questions in the current requirements");
    const assumptions = [
        selection.platforms.includes("mobile") ? selection.platforms.includes("web") ? "A web app plus one mobile app for iOS and Android built from a shared codebase" : "One mobile app for iOS and Android built from a shared codebase" : "A responsive web app that works on desktop and mobile browsers",
        selection.designStatus === "ready" ? "Finished designs are provided and need only light adaptation" : selection.designStatus === "partial" ? "Existing designs or a prototype are reused and completed" : "A clean custom interface is designed from scratch, without extensive brand work",
        "Proven third-party services are used for standard needs instead of building them from scratch",
        ...selection.approach === "rapid" ? [
            "Rapid MVP path: compact discovery and one design pass on reusable components, so some decisions are made during the build"
        ] : [],
        ...text.assumptions
    ];
    return {
        currency: "EUR",
        startingPrice,
        startingPriceNote: STARTING_PRICE_NOTE,
        timelineWeeks: internal.timelineWeeks,
        timelineNote: internal.timelineWeeks ? "Indicative only. Depends on feedback speed, team setup and final scope." : "The scope is too open or too large for a meaningful timeline yet. We would define it during discovery.",
        confidence: internal.clarity,
        included: internal.lines.map((l)=>({
                id: l.id,
                label: l.label,
                group: l.group,
                size: sizeOf(l),
                note: l.note
            })),
        later: internal.later,
        keyDrivers: drivers,
        assumptions: assumptions.slice(0, 9),
        exclusions: [
            ...STANDARD_EXCLUSIONS,
            ...text.exclusions
        ].slice(0, 8),
        disclaimer: DISCLAIMER,
        heuristicsNote: HEURISTICS_NOTE
    };
}
