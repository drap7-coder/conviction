export const morningEvents = ["morning_start", "morning_action", "morning_next", "morning_three"] as const;
type Milestone = typeof morningEvents[number];
type Week = { first: number; last: number; actions: number };
const dayMs = 86400000;

export function localDay(now: Date) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / dayMs;
}

// First seven local calendar days. The day number has no time zone or identity attached.
export function morningStep(prior: Week | null, now: Date, action: boolean) {
  const today = localDay(now);
  const week = prior ?? { first: today, last: -1, actions: 0 };
  const age = today - week.first;
  if (now.getHours() < 5 || now.getHours() >= 12 || age < 0 || age > 6 ||
      !Number.isInteger(age) || !Number.isInteger(week.actions) || week.last >= today) return null;
  const events: Milestone[] = prior ? [] : ["morning_start"];
  const next = { ...week };
  if (action) {
    next.last = today;
    next.actions++;
    if (next.actions === 1) events.push("morning_action");
    if (age === 1) events.push("morning_next");
    if (next.actions === 3) events.push("morning_three");
  }
  return events.length || action ? { next, events } : null;
}

export function validCohort(day: unknown, now = Date.now()): day is number {
  const utc = Math.floor(now / dayMs);
  return typeof day === "number" && Number.isInteger(day) && day >= utc - 7 && day <= utc + 1;
}

export type MorningRow = { date: string; event: string; count: string };
export function morningReport(rows: MorningRow[], now = Date.now()) {
  const days = new Map<string, Map<string, number>>();
  for (const {date,event,count} of rows) {
    if (!event.startsWith("morning_")) continue;
    const counts = days.get(date) ?? new Map<string, number>();
    counts.set(event, Number(count));
    days.set(date, counts);
  }
  const cohorts = Array.from(days, ([date, counts]) => ({
    date, mature: Date.parse(date) + 8 * dayMs <= now,
    starts: counts.get("morning_start") ?? 0, acted: counts.get("morning_action") ?? 0,
    nextDay: counts.get("morning_next") ?? 0, threeMornings: counts.get("morning_three") ?? 0,
  }));
  const complete = cohorts.filter(row => row.mature && row.starts > 0);
  const total = (key: "starts" | "acted" | "nextDay" | "threeMornings") =>
    complete.reduce((sum, row) => sum + row[key], 0);
  const starts = total("starts");
  const pct = (n:number) => starts ? Math.round(1000 * n / starts) / 10 : null;
  return { matureStarts: starts, actedPct: pct(total("acted")), nextDayPct: pct(total("nextDay")),
    threeMorningsPct: pct(total("threeMornings")), cohorts };
}
