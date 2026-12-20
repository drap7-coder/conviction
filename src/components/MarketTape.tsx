"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { fmtDollarPrice } from "@/lib/display/format";
import { buildSparklineGeometry } from "@/lib/display/sparkline";
import { getLivePrice } from "@/lib/market/live-quote";
import { companyDetailHref } from "@/lib/market/company-detail-href";
import {
  subscribeMarketData,
  type MarketDataSubscription,
} from "@/lib/market/client-market-data";
import type { StockQuote } from "@/lib/market/quotes";

const ANCHOR_ITEMS = [
  { ticker: "DIA", symbol: "DIA" },
  { ticker: "SPY", symbol: "SPY" },
  { ticker: "QQQ", symbol: "QQQ" },
  { ticker: "GLD", symbol: "GLD" },
  { ticker: "IWM", symbol: "IWM" },
  { ticker: "USO", symbol: "USO" },
  { ticker: "BTC-USD", symbol: "BTC" },
] as const;

const TRENDING_LIMIT = 5;

type TapeItem = {
  ticker: string;
  symbol: string;
};

type FlashTone = "up" | "down";

function formatChange(value: number | null): string {
  if (value === null) return "—";
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function TapeSequence({
  items,
  quoteMap,
  flashes,
  loading,
  hidden = false,
}: {
  items: TapeItem[];
  quoteMap: Map<string, StockQuote>;
  flashes: Record<string, FlashTone>;
  loading: boolean;
  hidden?: boolean;
}) {
  return (
    <div className="market-tape-seq" aria-hidden={hidden || undefined}>
      {items.map((item, index) => {
        const quote = quoteMap.get(item.ticker);
        const live = quote ? getLivePrice(quote) : null;
        const changePercent = live?.changePercent ?? quote?.changePercent ?? null;
        const points = quote?.sparkline?.map(p => p.close).filter(Number.isFinite).slice(-24) ?? [];
        const trend = points.length > 1 ? buildSparklineGeometry(points, 54, 22, 2) : null;
        const sessionCode = live?.label === "Pre-Market" ? "PRE" : live?.label === "After Hours" ? "AH" : null;
        const tone = changePercent === null ? "quiet" : changePercent > 0 ? "up" : changePercent < 0 ? "down" : "quiet";
        const flash = flashes[item.ticker];
        const href = companyDetailHref(item.ticker) ?? `/companies/${encodeURIComponent(item.ticker)}`;
        const className = `market-tape-item${flash ? ` is-flashing is-${flash}` : ""}`;

        return (
          <Link
            className={className}
            href={href}
            prefetch={false}
            tabIndex={hidden ? -1 : undefined}
            title={`${quote?.name || item.symbol} · Quotes may be delayed`}
            key={`${hidden ? "dup" : "live"}-${item.ticker}-${index}`}
          >
            <span className="market-tape-symbol">{item.symbol}</span>
            {trend && <svg className="tape-spark" width="54" height="22" aria-hidden="true">
              <path d={trend.path} stroke="currentColor" strokeWidth="1.65" fill="none" strokeLinejoin="round" />
            </svg>}
            <span className="tape-price">{fmtDollarPrice(live?.price ?? quote?.price ?? null)}</span>
            <span className={`market-tape-change is-${tone}`}>
              {loading ? "—" : formatChange(changePercent)}
            </span>
            {!loading && sessionCode ? <span className="market-tape-session">{sessionCode}</span> : null}
          </Link>
        );
      })}
    </div>
  );
}

export function MarketTape() {
  const [paused, setPaused] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  useEffect(() => {
    try { setPaused(localStorage.getItem("iqbulls-tape-paused") === "1"); } catch { /* Storage optional. */ }
  }, []);
  function toggle() {
    const el = viewport.current;
    const transform = el?.firstElementChild && getComputedStyle(el.firstElementChild).transform;
    const offset = transform && transform !== "none" ? -new DOMMatrix(transform).m41 : 0;
    setPaused(!paused);
    try { localStorage.setItem("iqbulls-tape-paused", paused ? "0" : "1"); } catch { /* Keep in memory. */ }
    requestAnimationFrame(() => { if (el) el.scrollLeft = paused ? 0 : offset; });
  }
  const [quotes, setQuotes] = useState<StockQuote[]>([]);
  const [trending, setTrending] = useState<TapeItem[]>([]);
  const [flashes, setFlashes] = useState<Record<string, FlashTone>>({});
  const [loading, setLoading] = useState(true);
  const previousPrices = useRef(new Map<string, number>());
  const flashTimer = useRef<number | undefined>(undefined);

  useEffect(() => {

    function applyQuotes(nextQuotes: StockQuote[]) {
      const nextFlashes: Record<string, FlashTone> = {};
      const nextPrices = new Map(previousPrices.current);

      nextQuotes.forEach((quote) => {
        const live = getLivePrice(quote);
        const nextPrice = live.price ?? quote.price;
        const key = quote.ticker.toUpperCase();
        const previousPrice = previousPrices.current.get(key);
        if (nextPrice !== null) {
          if (previousPrice !== undefined && nextPrice !== previousPrice) {
            nextFlashes[key] = nextPrice > previousPrice ? "up" : "down";
          }
          nextPrices.set(key, nextPrice);
        }
      });

      previousPrices.current = nextPrices;
      setQuotes((current) => {
        const byTicker = new Map(current.map((quote) => [quote.ticker.toUpperCase(), quote] as const));
        nextQuotes.forEach((quote) => byTicker.set(quote.ticker.toUpperCase(), quote));
        return Array.from(byTicker.values());
      });
      if (Object.keys(nextFlashes).length > 0) {
        setFlashes((current) => ({ ...current, ...nextFlashes }));
        if (flashTimer.current !== undefined) window.clearTimeout(flashTimer.current);
        flashTimer.current = window.setTimeout(() => setFlashes({}), 900);
      }
      setLoading(false);
    }

    const subscription: MarketDataSubscription = subscribeMarketData({
      quoteTickers: ANCHOR_ITEMS.map((item) => item.ticker),
      trendingLimit: TRENDING_LIMIT,
      onQuotes: applyQuotes,
      onTrending: (payload) => {
        const reserved = new Set<string>(ANCHOR_ITEMS.map((item) => item.ticker));
        const companies = (payload.companies ?? [])
          .map((company) => ({
            ticker: company.ticker.trim().toUpperCase(),
            quote: company.quote,
          }))
          .filter((company) => company.ticker && !reserved.has(company.ticker))
          .slice(0, TRENDING_LIMIT);

        setTrending(companies.map((company) => ({ ticker: company.ticker, symbol: company.ticker })));
        applyQuotes(
          companies
            .map((company) => company.quote)
            .filter((quote): quote is StockQuote => Boolean(quote)),
        );
      },
    });

    return () => {
      subscription.unsubscribe();
      if (flashTimer.current !== undefined) window.clearTimeout(flashTimer.current);
    };
  }, []);

  const quoteMap = useMemo(
    () => new Map(quotes.map((quote) => [quote.ticker.toUpperCase(), quote] as const)),
    [quotes],
  );

  const items = useMemo<TapeItem[]>(
    () => [...ANCHOR_ITEMS, ...trending],
    [trending],
  );

  return (
    <section className={`market-tape${loading ? " is-loading" : ""}`} aria-label="Market tape" aria-busy={loading} data-paused={paused}>
      <button className="tape-toggle" onClick={toggle} type="button"
        aria-label={paused ? "Resume market ticker" : "Pause market ticker"}>
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
      <div ref={viewport} className="tape-viewport">
        <div className="market-tape-track">
          <TapeSequence items={items} quoteMap={quoteMap} flashes={flashes} loading={loading} />
          <TapeSequence items={items} quoteMap={quoteMap} flashes={flashes} loading={loading} hidden />
        </div>
      </div>
    </section>
  );
}
