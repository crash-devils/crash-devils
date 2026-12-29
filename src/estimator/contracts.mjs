/** Public, non-confidential constants only. */
export const DISCLAIMER = "This is a preliminary, non-binding estimate based on your current requirements. Final pricing, scope and delivery timeline will be confirmed after a detailed project discovery and technical review.";
export const HEURISTICS_NOTE = "Calculated from illustrative effort heuristics for typical MVP building blocks. It is not a validated quote.";
export const STARTING_PRICE_NOTE = "An approximate starting point for the lean first release described below, not a discount or a quote.";
export const BUDGET_FLOOR_SHARE = 0.3;
export const MAX_REDUCTION_PERCENT = 70;
export const LIMITS = {ideaMax: 4000, ideaMin: 12, maxAnswers: 6, answerMax: 1000, maxFiles: 5, maxFileBytes: 2 * 1024 * 1024, maxAttachmentChars: 50000, maxTotalAttachmentChars: 100000, maxBodyBytes: 2800000};
export const ATTACHMENT_FORMATS = ".pdf,.docx,.txt,.md,.csv,.png,.jpg,.jpeg,.webp";
export function budgetFloor(startingPrice) { return Math.ceil((startingPrice * BUDGET_FLOOR_SHARE - 1e-6) / 10) * 10; }
export function isBelowFloor(startingPrice,budget) { return budget.kind==="percent" ? budget.value>MAX_REDUCTION_PERCENT : budget.value<budgetFloor(startingPrice); }
export function budgetTarget(startingPrice,budget) {
  const raw=budget.kind==="amount"?Math.round(budget.value):Math.floor(startingPrice*(100-budget.value)/100+1e-6);
  return Math.max(budgetFloor(startingPrice),raw);
}
