"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { subscribeMarketData } from "@/lib/market/client-market-data";
import { getLivePrice } from "@/lib/market/live-quote";
import type { StockQuote } from "@/lib/market/quotes";

const LENSES = {
  markets: {
    label: "U.S. markets",
    tickers: ["DIA", "SPY", "QQQ", "IWM"],
  },
  macro: {
    label: "Rates & commodities",
    tickers: ["^TNX", "USO", "GLD", "UUP"],
  },
  crypto: {
    label: "Crypto",
    tickers: ["BTC-USD", "ETH-USD", "SOL-USD", "DOGE-USD"],
  },
} as const;

type Lens = keyof typeof LENSES;

const LABELS: Record<string, string> = {
  DIA: "Dow Jones",
  SPY: "S&P 500",
  QQQ: "Nasdaq 100",
  IWM: "Russell 2000",
  "^TNX": "U.S. 10-year",
  USO: "Crude oil",
  GLD: "Gold",
  UUP: "U.S. dollar",
  "BTC-USD": "Bitcoin",
  "ETH-USD": "Ethereum",
  "SOL-USD": "Solana",
  "DOGE-USD": "Dogecoin",
};

const ALL_TICKERS = Array.from(new Set(Object.values(LENSES).flatMap((lens) => [...lens.tickers])));

function formatLevel(ticker: string, value: number | null): string {
  if (value === null) return "—";
  if (ticker === "^TNX") return `${value.toFixed(2)}%`;
  if (value >= 10_000) return value.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (value >= 100) return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 3 });
}

function formatMove(value: number | null, digits = 2): string {
  if (value === null) return "—";
  return `${value > 0 ? "+" : ""}${value.toFixed(digits)}`;
}

function formatTime(value: string | null | undefined): string {
  if (!value) return "Time unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Time unavailable";
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
    timeZoneName: "short",
  });
}

export function HomeSessionStrip() {
  const pathname = usePathname();
  const [lens, setLens] = useState<Lens>("markets");
  const [quotes, setQuotes] = useState<StockQuote[]>([]);

  useEffect(() => {
    if (pathname !== "/") return;
    const subscription = subscribeMarketData({
      quoteTickers: ALL_TICKERS,
      onQuotes: setQuotes,
    });
    return () => subscription.unsubscribe();
  }, [pathname]);

  const quoteMap = useMemo(
    () => new Map(quotes.map((quote) => [quote.ticker.toUpperCase(), quote] as const)),
    [quotes],
  );

  if (pathname !== "/") return null;

  const active = LENSES[lens];
  const representative = active.tickers.map((ticker) => quoteMap.get(ticker)).find(Boolean);
  const representativeLive = representative ? getLivePrice(representative) : null;
  const sessionLabel = representativeLive?.label
    ?? (representative?.marketState === "REGULAR" ? "Market open" : "Latest market close");

  return (
    <section className="home-session-strip" aria-label="Market session snapshot">
      <div className="home-session-strip-head">
        <div>
          <span className="home-session-status-dot" aria-hidden="true" />
          <strong>{sessionLabel}</strong>
          <time>{formatTime(representative?.asOf)}</time>
        </div>
        <div className="home-session-lenses" role="tablist" aria-label="Market lens">
          {(Object.keys(LENSES) as Lens[]).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={lens === key}
              onClick={() => setLens(key)}
            >
              {LENSES[key].label}
            </button>
          ))}
        </div>
        <Link href="/pulse">Open Pulse</Link>
      </div>

      <div className="home-session-cards" role="tabpanel" aria-label={`${active.label} quotes`}>
        {active.tickers.map((ticker) => {
          const quote = quoteMap.get(ticker);
          const live = quote ? getLivePrice(quote) : null;
          const move = live?.changePercent ?? null;
          const tone = move === null ? "quiet" : move > 0 ? "up" : move < 0 ? "down" : "quiet";
          return (
            <Link href={`/companies/${encodeURIComponent(ticker)}`} className={`home-session-card is-${tone}`} key={ticker}>
              <div>
                <span>{LABELS[ticker] ?? ticker}</span>
                <small>{ticker.replace("-USD", "")}{live?.label ? ` · ${live.label}` : ""}</small>
              </div>
              <strong>{formatLevel(ticker, live?.price ?? null)}</strong>
              <p>
                <b>{formatMove(live?.change ?? null)}</b>
                <b>{move === null ? "—" : `${formatMove(move)}%`}</b>
              </p>
              <time>Last · {formatTime(quote?.asOf)}</time>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
