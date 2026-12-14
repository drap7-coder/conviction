"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getLivePrice } from "@/lib/market/live-quote";
import { subscribeMarketData } from "@/lib/market/client-market-data";
import type { StockQuote } from "@/lib/market/quotes";
import type { SectorProfile } from "@/lib/market/sector-profile";
import { LogoDisplay } from "@/app/components/LogoDisplay";
import { PriceTrendCard } from "@/app/components/PriceTrendCard";
import { WatchlistTrackControl } from "@/app/components/WatchlistTrackControl";
import { useWatchlistTracking } from "@/app/components/use-watchlist-tracking";
import { rangePosition } from "@/lib/market/quote-gauges";
import { fmtCompactCurrency, fmtMarketCap } from "@/lib/display/format";
import { EmbedCode } from "@/components/EmbedCode";

interface CompanyQuoteCardProps {
  ticker: string;
  companyName: string;
  sectorName: string | null;
  /** @deprecated LogoDisplay resolves favicons / sector badges from ticker. */
  logoUrl?: string | null;
  initialQuote?: StockQuote | null;
  assetLabel?: string;
}

function formatPrice(value: number | null): string {
  if (value === null) return "—";
  return value.toLocaleString(undefined, {
    maximumFractionDigits: value >= 100 ? 2 : 3,
    minimumFractionDigits: value >= 1 ? 2 : 3,
  });
}

function formatChange(value: number | null, percent: number | null) {
  if (value === null || percent === null) return null;
  const sign = value > 0 ? "+" : value < 0 ? "-" : "";
  return {
    dollars: `${sign}$${Math.abs(value).toFixed(2)}`,
    percent: `${percent > 0 ? "+" : ""}${percent.toFixed(2)}%`,
  };
}

function formatDividendYield(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return `${value.toFixed(value >= 10 ? 1 : 2)}%`;
}

/**
 * One card for who it is, what it costs, and how it moves.
 * Identity + quote above a pencil rule; chart below.
 */
export function CompanyQuoteCard({
  ticker,
  companyName,
  sectorName,
  initialQuote = null,
  assetLabel = "Public company",
}: CompanyQuoteCardProps) {
  const [quote, setQuote] = useState<StockQuote | null>(initialQuote);
  const [profile, setProfile] = useState<SectorProfile | null>(null);
  const [loading, setLoading] = useState(initialQuote === null);
  const { trackedTickers, addingTicker, addToWatchlist } =
    useWatchlistTracking();

  useEffect(() => {
    let cancelled = false;
    const subscription = subscribeMarketData({
      quoteTickers: [ticker],
      onQuotes: (quotes) => {
        if (cancelled) return;
        setQuote(quotes[0] ?? null);
        setLoading(false);
      },
    });

    async function loadProfile() {
      try {
        const profileRes = await fetch(
          `/api/market/sector-profile?tickers=${encodeURIComponent(ticker)}`,
        );
        if (profileRes.ok) {
          const data = (await profileRes.json()) as {
            profiles?: SectorProfile[];
          };
          if (!cancelled) setProfile((data.profiles ?? [])[0] ?? null);
        }
      } catch {
        // ignore
      }
    }
    void loadProfile();
    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [ticker]);

  const quoteIsStale = useMemo(() => {
    if (!quote?.asOf) return false;
    const age = Date.now() - new Date(quote.asOf).getTime();
    return Number.isFinite(age) && age > 30 * 60_000;
  }, [quote?.asOf]);

  const live = useMemo(() => {
    if (!quote) return null;
    const weekday = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      weekday: "short",
    }).format(new Date());
    if (weekday === "Sat" || weekday === "Sun" || quoteIsStale) {
      return {
        price: quote.price,
        change: quote.change,
        changePercent: quote.changePercent,
        label: null,
        session: "closed" as const,
      };
    }
    return getLivePrice(quote);
  }, [quote, quoteIsStale]);
  const isExtendedSession =
    live?.session === "pre_market" || live?.session === "after_hours";
  // Chart meta often omits marketCap — quoteSummary price module fills the gap.
  const marketCap = quote?.marketCap ?? profile?.marketCap ?? null;
  const dividendYield = profile?.dividendYield ?? null;

  let changeText: ReturnType<typeof formatChange> = null;
  let arrow: string | null = null;
  if (live) {
    changeText =
      live.change !== null && live.changePercent !== null
        ? formatChange(live.change, live.changePercent)
        : null;
    arrow =
      live.change !== null
        ? live.change > 0
          ? "▲"
          : live.change < 0
            ? "▼"
            : null
        : null;
  }

  let regularChangeText: ReturnType<typeof formatChange> = null;
  if (quote) {
    regularChangeText =
      quote.change !== null && quote.changePercent !== null
        ? formatChange(quote.change, quote.changePercent)
        : null;
  }

  const direction =
    live?.change != null
      ? live.change > 0
        ? "up"
        : live.change < 0
          ? "down"
          : ""
      : "";
  const regularDirection =
    quote?.change != null
      ? quote.change > 0
        ? "up"
        : quote.change < 0
          ? "down"
          : ""
      : "";
  const rangePercent = quote
    ? rangePosition(
        live?.price ?? quote.price,
        quote.fiftyTwoWeekLow,
        quote.fiftyTwoWeekHigh,
      )
    : null;
  const rangeDescription = rangePercent === null
    ? "Its position in the 52-week range is not available yet"
    : rangePercent <= 20
      ? "It is trading near the low end of its 52-week range"
      : rangePercent >= 80
        ? "It is trading near the high end of its 52-week range"
        : "It is trading near the middle of its 52-week range";
  const moveDescription = live?.changePercent == null
    ? `${ticker}'s latest move is not available`
    : live.changePercent > 0
      ? `${ticker} is up ${Math.abs(live.changePercent).toFixed(2)}% in the latest session`
      : live.changePercent < 0
        ? `${ticker} is down ${Math.abs(live.changePercent).toFixed(2)}% in the latest session`
        : `${ticker} is unchanged in the latest session`;
  const sessionLabel =
    quoteIsStale
      ? "Latest available"
      : quote?.marketState === "REGULAR"
      ? "Market open"
      : quote?.marketState === "PRE"
        ? "Pre-market"
        : quote?.marketState === "POST"
          ? "After hours"
          : "Market closed";
  const quoteTimestamp = quote?.asOf
    ? new Date(quote.asOf).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "America/New_York",
        timeZoneName: "short",
      })
    : null;
  const sessionClass = !quoteIsStale && (quote?.marketState === "REGULAR" || isExtendedSession)
    ? " is-session-active"
    : " is-session-closed";

  const extendedSessionTone = (() => {
    if (!isExtendedSession) return "quiet";
    if (direction === "up") return "up";
    if (direction === "down") return "down";
    return "quiet";
  })();

  return (
    <section
      className="company-quote-card ink-panel"
      aria-label={`${ticker} quote and chart`}
    >
      <header className="company-quote-top">
        <div className="company-quote-identity">
          <span className="company-quote-logo" aria-hidden="true">
            <LogoDisplay ticker={ticker} size="detail" />
          </span>
          <div className="company-quote-copy">
            <div className="company-quote-ticker-row">
              <h2 className="company-quote-ticker">
                {ticker}
                <span className="sr-only">{` ${companyName}`}</span>
              </h2>
              <WatchlistTrackControl
                ticker={ticker}
                companyName={companyName}
                tracked={trackedTickers.has(ticker.toUpperCase())}
                adding={addingTicker === ticker}
                onAdd={addToWatchlist}
                size="quote"
                surface="paper"
              />
              <Link
                href={`/manage?view=portfolio&ticker=${encodeURIComponent(ticker)}#manage-compose`}
                className="company-own-link"
                aria-label={`Add ${ticker} as a portfolio holding`}
              >
                <span aria-hidden="true">＋</span>
                Add holding
              </Link>
            </div>
            <p className="company-quote-name">
              {companyName}
              {sectorName ? (
                <>
                  <span className="company-quote-sep" aria-hidden="true">
                    ·
                  </span>
                  <span className="company-quote-sector">{sectorName}</span>
                </>
              ) : null}
              <span className="company-quote-sep" aria-hidden="true">·</span>
              <span className="company-quote-sector">{assetLabel}</span>
            </p>
          </div>
        </div>

        <div className="company-quote-price" aria-label={`${ticker} price`}>
          <span
            className={`evidence-live-pill company-live-pill${loading && !quote ? " is-updating" : sessionClass}`}
          >
            <span className="company-live-dot" aria-hidden="true">
              <i className="company-live-ping" />
              <i className="company-live-core" />
            </span>
            {loading && !quote ? "Updating" : sessionLabel}
          </span>
          {loading ? (
            <span className="company-quote-price-loading">—</span>
          ) : live?.price != null ? (
            <>
              <div className="company-quote-price-row">
                <span className={`company-quote-arrow ${direction}`}>
                  {arrow}
                </span>
                <span className="company-quote-price-big tnum">
                  ${formatPrice(live.price)}
                </span>
              </div>
              {changeText ? (
                <span className={`company-quote-change ${direction}`}>
                  <span
                    className={`company-quote-change-chip tnum ${direction}`}
                    aria-label={`${changeText.dollars} (${changeText.percent})`}
                  >
                    {changeText.dollars}
                    <span className="company-quote-change-pct">
                      ({changeText.percent})
                    </span>
                  </span>
                  {live.label ? (
                    <span
                      className={`company-quote-session-pill ${extendedSessionTone === "up" ? "is-up" : extendedSessionTone === "down" ? "is-down" : "is-quiet"}${isExtendedSession ? " is-extended" : ""}`}
                      aria-label={`${live.label} session`}
                    >
                      <span
                        className="company-quote-session-dot"
                        aria-hidden="true"
                      />
                      {live.label}
                    </span>
                  ) : null}
                </span>
              ) : live.label ? (
                <span
                  className={`company-quote-session-pill ${extendedSessionTone === "up" ? "is-up" : extendedSessionTone === "down" ? "is-down" : "is-quiet"}${isExtendedSession ? " is-extended" : ""}`}
                  aria-label={`${live.label} session`}
                >
                  <span
                    className="company-quote-session-dot"
                    aria-hidden="true"
                  />
                  {live.label}
                </span>
              ) : null}
              {isExtendedSession && quote ? (
                <span
                  className={`company-quote-close${regularDirection ? ` ${regularDirection}` : ""}`}
                  aria-label={
                    regularChangeText
                      ? `Regular close $${formatPrice(quote.price)}, ${regularChangeText.dollars} (${regularChangeText.percent}) on the day`
                      : `Regular close $${formatPrice(quote.price)}`
                  }
                >
                  <span className="company-quote-close-label">
                    Close ${formatPrice(quote.price)}
                  </span>
                  {regularChangeText ? (
                    <strong className="company-quote-close-change">
                      {regularChangeText.dollars}
                      <span className="company-quote-close-pct">
                        ({regularChangeText.percent})
                      </span>
                    </strong>
                  ) : null}
                </span>
              ) : null}
              {quoteTimestamp ? <span className="company-quote-asof">As of {quoteTimestamp}</span> : null}
            </>
          ) : (
            <span className="company-quote-price-na">Price unavailable</span>
          )}
        </div>
      </header>

      <div className={`company-quote-takeaway${direction ? ` is-${direction}` : ""}`}>
        <span>In one glance</span>
        <p>{moveDescription}. {rangeDescription}.</p>
        <small>{sessionLabel}{quoteTimestamp ? ` · ${quoteTimestamp}` : ""}</small>
      </div>

      <div className="company-quote-chart-surface">
        <PriceTrendCard ticker={ticker} showQuote={false} embedded />
      </div>

      <div className="company-quote-context" aria-label="Trading context">
        <article>
          <span>{assetLabel === "Public company" ? "Company market value" : "Fund assets"}</span>
          <strong className="tnum">
            {loading ? "—" : fmtMarketCap(marketCap)}
          </strong>
          <small>{quote?.exchange ?? "Exchange unavailable"}</small>
        </article>
        <article>
          <span>Dividend yield</span>
          <strong className="tnum">
            {loading ? "—" : formatDividendYield(dividendYield)}
          </strong>
          <small>
            {dividendYield === null && !loading
              ? "No trailing yield"
              : "Trailing twelve months"}
          </small>
        </article>
        <article>
          <span>Trading activity</span>
          <strong className="tnum">
            {loading ? "—" : fmtCompactCurrency(quote?.dollarVolume ?? null)}
          </strong>
          <small>{sessionLabel}</small>
        </article>
        <article className="company-range-stat">
          <span>52-week range position</span>
          <strong className="tnum">
            {rangePercent === null ? "—" : `${Math.round(rangePercent)}%`}
          </strong>
          <small>
            {quote?.fiftyTwoWeekLow == null || quote?.fiftyTwoWeekHigh == null
              ? "Range unavailable"
              : `$${formatPrice(quote.fiftyTwoWeekLow)} low · $${formatPrice(quote.fiftyTwoWeekHigh)} high`}
          </small>
          <div className="company-range-track" aria-hidden="true">
            <i
              style={{
                width: rangePercent === null ? "0%" : `${rangePercent}%`,
              }}
            />
          </div>
        </article>
      </div>

      <div className="company-quote-embed">
        <EmbedCode
          path={`/embed/quote/${encodeURIComponent(ticker)}`}
          title={`IQBulls ${ticker} Quote`}
        />
      </div>
    </section>
  );
}
