"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { subscribeMarketData } from "@/lib/market/client-market-data";
import { getLivePrice } from "@/lib/market/live-quote";
import type { StockQuote } from "@/lib/market/quotes";

const TICKERS = ["^GSPC", "USO", "BTC-USD"] as const;

const LABELS: Record<string, string> = {
  "^GSPC": "S&P 500",
  USO: "Crude oil",
  "BTC-USD": "Bitcoin",
};

const SYMBOLS: Record<string, string> = {
  "^GSPC": "SPX",
  USO: "OIL",
  "BTC-USD": "BTC",
};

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
  const [quotes, setQuotes] = useState<StockQuote[]>([]);

  useEffect(() => {
    if (pathname !== "/") return;
    const subscription = subscribeMarketData({
      quoteTickers: [...TICKERS],
      onQuotes: setQuotes,
    });
    return () => subscription.unsubscribe();
  }, [pathname]);

  const quoteMap = useMemo(
    () => new Map(quotes.map((quote) => [quote.ticker.toUpperCase(), quote] as const)),
    [quotes],
  );

  if (pathname !== "/") return null;

  const latestQuote = TICKERS
    .map((ticker) => quoteMap.get(ticker))
    .filter((quote): quote is StockQuote => Boolean(quote))
    .sort((a, b) => new Date(b.asOf ?? 0).getTime() - new Date(a.asOf ?? 0).getTime())[0];

  return (
    <section className="home-session-strip" aria-label="Market session snapshot">
      <div className="home-session-strip-head">
        <div>
          <span className="home-session-status-dot" aria-hidden="true" />
          <strong>Market snapshot</strong>
          <time>Updated {formatTime(latestQuote?.asOf)}</time>
        </div>
        <Link href="/pulse">Open Pulse</Link>
      </div>

      <div className="home-session-cards" aria-label="Essential market quotes">
        {TICKERS.map((ticker) => {
          const quote = quoteMap.get(ticker);
          const live = quote ? getLivePrice(quote) : null;
          const move = live?.changePercent ?? null;
          const tone = move === null ? "quiet" : move > 0 ? "up" : move < 0 ? "down" : "quiet";
          return (
            <Link href={`/companies/${encodeURIComponent(ticker)}`} className={`home-session-card is-${tone}`} key={ticker}>
              <div>
                <span>{LABELS[ticker] ?? ticker}</span>
                <small>{SYMBOLS[ticker] ?? ticker}{live?.label ? ` · ${live.label}` : ""}</small>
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
