const PRICE_OR_EFFORT = /[€$£¥]|\b(eur|euros?|usd|gbp|dollars?|pounds?)\b|\b\d[\d.,]*\s*(k\b|hours?\b|hrs?\b|h\b|man-?days?\b|person-?days?\b)|\b(per|an|\/)\s*hour\b|\bhourly\b|\b(day|sell|billing)\s+rate\b|\bbudget of\b/i;
export function looksLikePriceOrEffort(text) {
    return PRICE_OR_EFFORT.test(text);
}
export function cleanText(raw, max) {
    if (typeof raw !== "string") return "";
    const text = raw.replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim();
    if (text === "" || looksLikePriceOrEffort(text)) return "";
    return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
export function cleanList(raw, maxItems, maxLength) {
    if (!Array.isArray(raw)) return [];
    const out = [];
    for (const item of raw){
        const text = cleanText(item, maxLength);
        if (text !== "" && !out.includes(text)) out.push(text);
        if (out.length >= maxItems) break;
    }
    return out;
}
