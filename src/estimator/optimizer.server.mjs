import { ALTERNATIVES, CATALOG_BY_ID, RAPID_DELIVERY, STARTING_PRICE } from "./catalog.server.mjs";
import { budgetFloor, budgetTarget, isBelowFloor, MAX_REDUCTION_PERCENT } from "./contracts.mjs";
import { computeEstimate, normalizeSelection, roundUpPrice, scopeStartingPrice, toPublicEstimate } from "./engine.server.mjs";
import { cleanText } from "./sanitize.mjs";
const eur = (n)=>`€${Math.round(n).toLocaleString("en-IE")}`;
const ORDER = {
    could: 0,
    should: 1,
    must: 2
};
const LOWER = {
    high: "medium",
    medium: "low"
};
export function rulesPrioritisation(selection) {
    const items = selection.modules.filter((m)=>m.phase === "mvp").map((m)=>{
        const module = CATALOG_BY_ID.get(m.id);
        return {
            id: m.id,
            priority: module?.defaultPriority ?? "must",
            canSimplify: true,
            minQuantity: Math.max(1, Math.ceil(m.quantity / 2)),
            tradeoff: "",
            simplifyNote: ""
        };
    }).sort((a, b)=>ORDER[a.priority] - ORDER[b.priority]);
    return {
        source: "rules",
        coreOutcome: "",
        items,
        singlePlatform: null
    };
}
export function validatePrioritisation(raw, selection) {
    const mvp = new Map(selection.modules.filter((m)=>m.phase === "mvp").map((m)=>[
            m.id,
            m
        ]));
    const seen = new Set();
    const items = [];
    for (const item of raw.items){
        const current = mvp.get(item.id);
        const module = CATALOG_BY_ID.get(item.id);
        if (!current || !module || seen.has(item.id)) continue;
        seen.add(item.id);
        items.push({
            id: item.id,
            priority: module.protected ? "must" : item.priority,
            canSimplify: module.protected ? false : item.canSimplify,
            minQuantity: Math.min(current.quantity, Math.max(1, Math.trunc(item.minQuantity) || 1)),
            tradeoff: cleanText(item.tradeoff, 220),
            simplifyNote: cleanText(item.simplifyNote, 220)
        });
    }
    for (const m of mvp.values()){
        if (!seen.has(m.id)) items.push({
            id: m.id,
            priority: "must",
            canSimplify: false,
            minQuantity: m.quantity,
            tradeoff: "",
            simplifyNote: ""
        });
    }
    const ordinary = items.filter((i)=>!CATALOG_BY_ID.get(i.id)?.protected);
    if (!ordinary.some((i)=>i.priority === "must")) {
        const promote = ordinary.some((i)=>i.priority === "should") ? "should" : "could";
        for (const item of ordinary)if (item.priority === promote) item.priority = "must";
    }
    const both = selection.platforms.includes("web") && selection.platforms.includes("mobile");
    return {
        source: raw.source,
        coreOutcome: cleanText(raw.coreOutcome, 240),
        items,
        singlePlatform: both ? raw.singlePlatform : null
    };
}
const requiredByRemaining = (selection, id)=>selection.modules.some((m)=>m.phase === "mvp" && m.id !== id && (CATALOG_BY_ID.get(m.id)?.requires ?? []).includes(id));
export const PROCESS_EXCLUDED = [
    "Extensive market and competitor research",
    "Lengthy discovery workshops",
    "Exhaustive requirements documents",
    "Several rounds of polished prototypes",
    "Elaborate analysis that the first release does not depend on"
];
export const STANDARDS_KEPT = [
    "Compact discovery with risk and feasibility checks",
    "Explicit scope and acceptance criteria",
    "Architecture and setup appropriate for the product",
    "Essential testing and security",
    "Reliable, working core flows",
    "Production deployment standards",
    "A lower price comes from less work, never poorer work"
];
export function canDefer(selection, id) {
    const module = CATALOG_BY_ID.get(id);
    const mvp = selection.modules.filter((m)=>m.phase === "mvp");
    if (!module || module.protected || !mvp.some((m)=>m.id === id) || mvp.length <= 1) return false;
    return !requiredByRemaining(selection, id);
}
function withModule(selection, id, change) {
    return {
        ...selection,
        modules: selection.modules.map((m)=>m.id === id ? change(m) : m)
    };
}
export function optimizeSelection(originalSelection, target, rawPrioritisation, config, options = {
    allowRapid: false
}) {
    const original = normalizeSelection(originalSelection);
    const prioritisation = validatePrioritisation(rawPrioritisation, original);
    const state = {
        selection: original,
        deferred: new Map(),
        simplified: new Map(),
        platformDropped: null,
        rapid: original.approach === "rapid"
    };
    const met = ()=>scopeStartingPrice(computeEstimate(state.selection, config)) <= target;
    const labelOf = (id)=>CATALOG_BY_ID.get(id)?.label ?? id;
    const defer = (item)=>{
        if (item.priority === "must" || !canDefer(state.selection, item.id)) return false;
        const note = item.tradeoff || `${labelOf(item.id)} moves to Phase 2.`;
        state.selection = withModule(state.selection, item.id, (m)=>({
                ...m,
                phase: "later",
                note
            }));
        state.deferred.set(item.id, note);
        state.simplified.delete(item.id);
        return true;
    };
    const simplify = (item)=>{
        const module = CATALOG_BY_ID.get(item.id);
        const current = state.selection.modules.find((m)=>m.id === item.id && m.phase === "mvp");
        if (!module || !current || module.protected || !item.canSimplify) return false;
        if (requiredByRemaining(state.selection, item.id)) return false;
        const complexity = current.complexity === "low" ? "low" : LOWER[current.complexity];
        const quantity = module.scalable ? Math.min(current.quantity, item.minQuantity) : current.quantity;
        if (complexity === current.complexity && quantity === current.quantity) return false;
        state.selection = withModule(state.selection, item.id, (m)=>({
                ...m,
                complexity,
                quantity
            }));
        state.simplified.set(item.id, item.simplifyNote || (quantity < current.quantity && module.scalable ? `${module.label}: fewer ${module.scalable.unit === "entity" ? "entities" : "integrations"} in the first release.` : `${module.label} starts as a basic version; advanced options follow later.`));
        return true;
    };
    const dropPlatform = ()=>{
        const keep = prioritisation.singlePlatform;
        if (!keep || state.selection.platforms.length < 2) return false;
        state.selection = {
            ...state.selection,
            platforms: [
                keep
            ]
        };
        state.platformDropped = keep === "web" ? "mobile" : "web";
        return true;
    };
    const run = (steps)=>{
        let progress = true;
        while(progress && !met()){
            progress = false;
            for (const step of steps){
                if (met()) return;
                if (step()) progress = true;
            }
        }
    };
    const goRapid = ()=>{
        if (!options.allowRapid || state.rapid) return false;
        state.selection = {
            ...state.selection,
            approach: "rapid"
        };
        state.rapid = true;
        return true;
    };
    const by = (priority)=>prioritisation.items.filter((i)=>i.priority === priority);
    run(by("could").map((i)=>()=>defer(i)));
    if (options.allowRapid) {
        run([
            goRapid
        ]);
        run([
            dropPlatform
        ]);
        run(by("should").map((i)=>()=>simplify(i)));
    } else {
        run(by("should").map((i)=>()=>simplify(i)));
        run([
            dropPlatform
        ]);
    }
    run(by("should").map((i)=>()=>defer(i)));
    run(by("must").map((i)=>()=>simplify(i)));
    return {
        ...state,
        prioritisation
    };
}
export function startingPriceFor(originalSelection, config, ranking = rulesPrioritisation(originalSelection)) {
    const original = {...normalizeSelection(originalSelection), approach: "standard"};
    const internal = computeEstimate(original, config);
    const candidate = roundUpPrice(internal.investment.min * STARTING_PRICE.shareOfLowerEstimate);
    const applied = optimizeSelection(original, candidate, ranking, config, {allowRapid: true});
    const publicInternal = computeEstimate(applied.selection, config);
    const feasibleMinimum = scopeStartingPrice(publicInternal);
    return {
      amount: Math.max(candidate, feasibleMinimum), candidate, feasibleMinimum,
      basis: candidate >= feasibleMinimum ? "candidate" : "feasible_minimum",
      internal, publicInternal, applied
    };
}
export function buildOptimization(originalSelection, budget, rawPrioritisation, config) {
    const original = {
        ...normalizeSelection(originalSelection),
        approach: "standard"
    };
    const start = startingPriceFor(original, config, rawPrioritisation);
    const originalEstimate = start.publicInternal;
    const baseline = start.amount;
    const floorAmount = budgetFloor(baseline);
    if (isBelowFloor(baseline, budget)) {
        return {
            kind: "below_floor",
            floorAmount,
            baselineStartingPrice: baseline,
            message: `The lowest budget we optimize for is ${eur(floorAmount)}, which is 30% of your estimated starting price (from ${eur(baseline)}), a reduction of at most ${MAX_REDUCTION_PERCENT}%. Below that a working first version of this product is unlikely, so we would rather talk it through with you than show a number we cannot stand behind.`
        };
    }
    const target = budgetTarget(baseline, budget);
    if (budget.value <= 0 || target >= baseline) {
        return {
            kind: "invalid",
            message: `That is not lower than your estimated starting price (from ${eur(baseline)}). Enter a lower amount.`
        };
    }
    // The visitor is reducing the displayed first release, not the original
    // (more expensive) full scope. Never restore deferred work or standard discovery.
    const baselineScope = start.applied;
    const allowRapid = baselineScope.selection.approach === "rapid" ||
        (baseline - target) * 100 >= baseline * RAPID_DELIVERY.minReductionPct;
    const delta = optimizeSelection(baselineScope.selection, target, rawPrioritisation, config, {allowRapid});
    const retained = new Set(delta.selection.modules.filter(m => m.phase === "mvp").map(m => m.id));
    const applied = {
        ...delta,
        deferred: new Map([...baselineScope.deferred, ...delta.deferred]),
        simplified: new Map([...baselineScope.simplified, ...delta.simplified].filter(([id]) => retained.has(id))),
        platformDropped: delta.platformDropped ?? baselineScope.platformDropped
    };
    const lean = computeEstimate(applied.selection, config);
    const leanStart = scopeStartingPrice(lean);
    const status = leanStart > target ? "infeasible" : "fits";
    const labelOf = (id)=>{
        const m = applied.selection.modules.find((x)=>x.id === id);
        const module = CATALOG_BY_ID.get(id);
        return module ? module.scalable && m && m.quantity > 1 ? `${module.label} (${m.quantity})` : module.label : id;
    };
    const phase2 = [
        ...applied.deferred
    ].map(([id, note])=>({
            id,
            label: labelOf(id),
            note
        }));
    if (applied.platformDropped) {
        phase2.push({
            id: `platform_${applied.platformDropped}`,
            label: applied.platformDropped === "mobile" ? "Mobile app (iOS & Android)" : "Web app",
            note: `Launch on ${applied.platformDropped === "mobile" ? "web" : "mobile"} first and add the other platform once the product is proven.`
        });
    }
    for (const item of lean.later){
        if (!applied.deferred.has(item.id)) phase2.push({
            id: item.id,
            label: item.label,
            note: item.note || "Already planned for later."
        });
    }
    const tradeoffs = [
        ...applied.rapid ? [
            "Rapid MVP path: discovery and planning are compact, so more decisions are made during the build and less is documented up front."
        ] : [],
        ...[
            ...applied.simplified.values()
        ],
        ...applied.platformDropped ? [
            `Only ${applied.platformDropped === "mobile" ? "the web app" : "the mobile app"} is built in the first release.`
        ] : [],
        ...applied.deferred.size > 0 ? [
            `${applied.deferred.size} feature${applied.deferred.size === 1 ? " is" : "s are"} in Phase 2 and not available at launch (including work deferred in the starting estimate).`
        ] : [],
        applied.rapid ? "Essential testing, security, architecture and deployment standards are preserved. Quality and delivery standards remain unchanged." : "Testing, security, design and project standards are the same as in the original estimate. Quality and delivery standards remain unchanged."
    ];
    const mustLabels = applied.prioritisation.items.filter((i)=>i.priority === "must" && !CATALOG_BY_ID.get(i.id)?.protected).map((i)=>CATALOG_BY_ID.get(i.id)?.label ?? i.id).slice(0, 4);
    let explanation;
    if (status === "fits") {
        explanation = `The first-release scope below meets your target: its starting price (from ${eur(leanStart)}) is at or below ${eur(target)}. This remains a preliminary starting estimate based on the scope shown.`;
    } else {
        explanation = `Your target of ${eur(target)} is not met. The lowest starting price we can calculate for the core scope is ${eur(leanStart)}. Going lower would mean dropping ${mustLabels.length > 0 ? mustLabels.join(", ").toLowerCase() : "core features"} or required security and testing, so we have not done that. The scope below is the minimum release estimated by this calculator; the alternatives show other ways to begin. Your target is a budget goal, not something we can promise to deliver for.`;
    }
    const alternatives = [];
    if (status === "infeasible") {
        if (applied.selection.platforms.length > 1) {
            const web = computeEstimate({
                ...applied.selection,
                platforms: [
                    "web"
                ]
            }, config);
            alternatives.push({
                id: "single_platform",
                title: "Launch on web first",
                description: "The same lean scope as a responsive web app. The mobile app follows once the product is proven.",
                startingPrice: scopeStartingPrice(web)
            });
        }
        const proto = ALTERNATIVES.discoveryPrototype;
        alternatives.push({
            id: "discovery_prototype",
            title: "Discovery and clickable prototype",
            description: "Workshops, a scoped plan and a realistic prototype to test with users or investors. It is not working software.",
            startingPrice: roundUpPrice(proto.minHours * config.sellRateEur)
        });
        alternatives.push({
            id: "phased_release",
            title: "Phased release",
            description: "Start with the minimum realistic release below and add Phase 2 features step by step as budget allows. Some tasks can be handled manually at first, which works for early users but does not scale.",
            startingPrice: leanStart
        });
        alternatives.push({
            id: "consultation",
            title: "Talk it through with the team",
            description: "A conversation about your budget and goals to find out what a realistic first step looks like.",
            startingPrice: null
        });
    }
    const estimate = toPublicEstimate(lean, applied.selection, {
        assumptions: [
            "Features listed under Phase 2 are not part of this price"
        ],
        exclusions: []
    }, leanStart);
    return {
        kind: "optimized",
        optimization: {
            status,
            prioritisedBy: applied.prioritisation.source,
            baselineStartingPrice: baseline,
            target: {
                amount: target,
                percentBelowStart: Math.round((1 - target / baseline) * 1000) / 10,
                basis: budget.kind
            },
            original: {
                startingPrice: baseline,
                timelineWeeks: originalEstimate.timelineWeeks
            },
            coreOutcome: applied.prioritisation.coreOutcome,
            selection: applied.selection,
            estimate,
            simplifiedIds: [
                ...applied.simplified.keys()
            ],
            phase2,
            tradeoffs,
            explanation,
            alternatives,
            approach: applied.rapid ? "rapid" : "standard",
            processExcluded: applied.rapid ? PROCESS_EXCLUDED : [],
            standardsKept: STANDARDS_KEPT,
            floorAmount
        }
    };
}
