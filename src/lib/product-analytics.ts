import { morningEvents, morningStep } from "./morning";

export const PRODUCT_EVENTS = [...morningEvents, "plus_shown", "brief_first_day", "brief_day_1", "brief_day_7", "brief_created", "plus_monthly", "plus_annual", "plus_free", "scenario_explored", "mover_context", "search_submitted", "movers_opened", "portfolio_setup_started", "portfolio_created", "holding_added", "return_visit", "brief_setup_started", "daily_brief_viewed", "brief_evidence_opened"] as const;
export type ProductEvent = typeof PRODUCT_EVENTS[number];

// Milestones only: never attach financial details, search terms, or identity.
export function trackProductEvent(event: ProductEvent, cohort?: number) {
  if (typeof window === "undefined" || navigator.doNotTrack === "1") return;
  try {
    void fetch("/api/analytics/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, cohort }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Measurement must never interrupt the product.
  }
}

/** Measure repeat coverage on specific UTC days without sending a browser identifier. */
export function briefDayEvent(first: number, today: number): ProductEvent | null {
  switch (today - first) {
    case 0: return "brief_first_day";
    case 1: return "brief_day_1";
    case 7: return "brief_day_7";
    default: return null;
  }
}

export function recordBriefDay() {
  if (typeof window === "undefined" || navigator.doNotTrack === "1") return;
  try {
    const day = Math.floor(Date.now() / 86_400_000);
    const key = "iqbulls-brief-first-day";
    if (localStorage.getItem("iqbulls-brief-last-day") === String(day)) return;
    const first = Number(localStorage.getItem(key) ?? day);
    localStorage.setItem(key, String(first));
    localStorage.setItem("iqbulls-brief-last-day", String(day));
    const event = briefDayEvent(first, day);
    if (event) trackProductEvent(event);
  } catch { /* Browser storage is optional. */ }
}

export function recordMorning(action = false) {
  if (typeof window === "undefined" || navigator.doNotTrack === "1" || document.hidden) return;
  try {
    const key = "iqbulls-morning-week-v1";
    const step = morningStep(JSON.parse(localStorage.getItem(key) ?? "null"), new Date(), action);
    if (!step) return;
    localStorage.setItem(key, JSON.stringify(step.next));
    for (const event of step.events) trackProductEvent(event, step.next.first);
  } catch { /* No measurement without browser storage. */ }
}
