/**
 * Minimal quote shape needed for getLivePrice.
 * Accepts either StockQuote from @/lib/market/quotes or @/lib/market/types.
 */
export interface LiveQuoteInput {
  ticker?: string;
  asOf?: string | null;
  extendedAsOf?: string | null;
  marketState: string | null;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  preMarketPrice: number | null;
  preMarketChange: number | null;
  preMarketChangePercent: number | null;
  postMarketPrice: number | null;
  postMarketChange: number | null;
  postMarketChangePercent: number | null;
}

export type MarketSession = "pre_market" | "regular" | "after_hours" | "closed";

export interface LivePrice {
  price: number | null;
  change: number | null;
  changePercent: number | null;
  label: string | null;
  session: MarketSession;
}

/** Extended-hours quote line for TradingView-style rows (nullable = No trades). */
export interface ExtendedSessionQuote {
  /** "Pre-Market" or "After Hours" when the ET clock is in that window. */
  sessionLabel: "Pre-Market" | "After Hours" | null;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  /** True when the session is extended but Yahoo has no print yet. */
  noTrades: boolean;
}

export function easternClockSession(now: Date): MarketSession {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  const weekday = value("weekday");
  const minutes = Number(value("hour")) * 60 + Number(value("minute"));

  if (weekday === "Sat" || weekday === "Sun") return "closed";
  if (minutes >= 4 * 60 && minutes < 9 * 60 + 30) return "pre_market";
  if (minutes >= 9 * 60 + 30 && minutes < 16 * 60) return "regular";
  if (minutes >= 16 * 60 && minutes < 20 * 60) return "after_hours";
  return "closed";
}

/** Stable cache partition so an overnight payload cannot bleed into pre-market. */
export function easternSessionCacheKey(now = new Date()): string {
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return `${date}:${easternClockSession(now)}`;
}

/**
 * Map a marketState string to a canonical MarketSession.
 */
export function getMarketSession(marketState: string | null): MarketSession {
  if (marketState === "PRE") return "pre_market";
  if (marketState === "POST" || marketState === "POSTPOST") return "after_hours";
  if (marketState === "REGULAR" || marketState === null) return "regular";
  return "closed";
}

/** Only use extended trades in a matching exchange window. A previous
 * regular close is the reference for both pre-market and post-market. */
export function getExtendedSessionQuote(quote: LiveQuoteInput, now = new Date()): ExtendedSessionQuote {
  const quiet: ExtendedSessionQuote = {sessionLabel:null, price:null, change:null, changePercent:null, noTrades:false};
  if (quote.ticker?.endsWith("-USD")) return quiet;
  const clock = easternClockSession(now);
  const pre = clock === "pre_market" && quote.marketState === "PRE";
  const post = clock === "after_hours" && quote.marketState === "POST";
  if (!pre && !post) return quiet;
  const price = pre ? quote.preMarketPrice : quote.postMarketPrice;
  if (quote.extendedAsOf !== undefined && price != null) {
    const stamp = Date.parse(quote.extendedAsOf ?? "");
    if (!Number.isFinite(stamp) || stamp > now.getTime() + 60000 ||
        easternSessionCacheKey(new Date(stamp)) !== easternSessionCacheKey(now)) return quiet;
  }
  const change = price != null && quote.price != null ? price - quote.price : null;
  return {
    sessionLabel: pre ? "Pre-Market" : "After Hours",
    price, noTrades: price == null, change,
    changePercent: change !== null && quote.price ? change / quote.price * 100 : null,
  };
}

export function getLivePrice(quote: LiveQuoteInput, now = new Date()): LivePrice {
  const extended = getExtendedSessionQuote(quote, now);
  if (extended.price != null && extended.sessionLabel) {
    return {
      price: extended.price, change: extended.change, changePercent: extended.changePercent,
      label: extended.sessionLabel,
      session: extended.sessionLabel === "Pre-Market" ? "pre_market" : "after_hours",
    };
  }
  return {
    price: quote.price, change: quote.change, changePercent: quote.changePercent, label: null,
    session: quote.ticker?.endsWith("-USD") ||
      (easternClockSession(now) === "regular" && quote.marketState !== "CLOSED") ? "regular" : "closed",
  };
}

export function quoteTime(quote: LiveQuoteInput, live: LivePrice) {
  return live.label ? quote.extendedAsOf ?? null : quote.asOf ?? null;
}
