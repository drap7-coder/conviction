"use client";

import { useId, useEffect, useMemo, useState } from "react";
import { fetchMarketHistory } from "@/lib/market/client-market-data";
import type { StockHistory, StockHistoryPoint } from "@/lib/market/quotes";
import type { EvidenceStatus } from "./evidence-request";
import { largestDecline } from "@/lib/market/price-decline";
import { computeSma } from "@/lib/market/technical-state";
import { inkBoxClass, inkChipClass } from "@/lib/display/ink-tone";

export type TrendRange = "1d" | "1w" | "1m" | "6m" | "1y";

interface PriceTrendCardProps {
  ticker: string;
  /** Optional external history — if provided, the card won't fetch on its own */
  history?: StockHistory | null;
  status?: EvidenceStatus;
  onRangeChange?: (range: TrendRange) => void;
  activeRange?: TrendRange;
  showQuote?: boolean;
  /** Render chart chrome only — used inside CompanyQuoteCard. */
  embedded?: boolean;
}

const RANGES: Array<{ label: string; value: TrendRange }> = [
  { label: "1D", value: "1d" },
  { label: "5D", value: "1w" },
  { label: "1M", value: "1m" },
  { label: "6M", value: "6m" },
  { label: "1Y", value: "1y" },
];

function formatPrice(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  return `$${value.toFixed(2)}`;
}

function formatPercent(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}%`;
}

function formatChange(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(2)}`;
}

const CHART_WIDTH = 360;
const CHART_HEIGHT = 126;
const PLOT_LEFT = 8;
const PLOT_RIGHT = 300;
const PLOT_TOP = 9;
const PLOT_BOTTOM = 101;

function formatChartDate(value: string, range: TrendRange): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  if (range === "1d") {
    return date.toLocaleTimeString("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" });
  }
  return date.toLocaleDateString("en-US", {
    timeZone: "America/New_York",
    month: "short",
    day: "numeric",
    year: range === "1y" ? "numeric" : undefined,
  });
}

function pointStamp(date: string, range: TrendRange) {
  return new Date(date).toLocaleString("en-US", {
    timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric",
    ...(["1d","1w"].includes(range) ? {hour:"numeric", minute:"2-digit", timeZoneName:"short"} as const : {}),
  });
}

function buildSeriesPath(
  values: Array<number | null>,
  domainMin: number,
  domainMax: number,
): string {
  const spread = domainMax - domainMin || 1;
  const lastIndex = Math.max(1, values.length - 1);
  let started = false;

  return values.map((value, index) => {
    if (value === null) return "";
    const x = PLOT_LEFT + (index / lastIndex) * (PLOT_RIGHT - PLOT_LEFT);
    const y = PLOT_TOP + ((domainMax - value) / spread) * (PLOT_BOTTOM - PLOT_TOP);
    const command = started ? "L" : "M";
    started = true;
    return `${command} ${x.toFixed(2)} ${y.toFixed(2)}`;
  }).filter(Boolean).join(" ");
}

function chartGeometry(points: StockHistoryPoint[], range: TrendRange) {
  if (points.length < 2) return null;
  const closes = points.map((point) => point.close);
  const rawMin = Math.min(...closes);
  const rawMax = Math.max(...closes);
  const rawSpread = rawMax - rawMin || Math.max(rawMax * 0.02, 1);
  const domainMin = rawMin - rawSpread * 0.08;
  const domainMax = rawMax + rawSpread * 0.08;
  const spread = domainMax - domainMin;
  const endPrice = closes.at(-1)!;
  const endY = PLOT_TOP + ((domainMax - endPrice) / spread) * (PLOT_BOTTOM - PLOT_TOP);
  const labelY = Math.max(PLOT_TOP + 8, Math.min(PLOT_BOTTOM - 8, endY));

  return {
    closes,
    path: buildSeriesPath(closes, domainMin, domainMax),
    domainMin,
    domainMax,
    endPrice,
    endY,
    labelY,
    startLabel: formatChartDate(points[0]!.date, range),
    endLabel: formatChartDate(points.at(-1)!.date, range),
    ticks: [rawMax, (rawMax + rawMin) / 2, rawMin].map((value) => ({
      value,
      y: PLOT_TOP + ((domainMax - value) / spread) * (PLOT_BOTTOM - PLOT_TOP),
    })),
  };
}

export function PriceTrendCard({
  ticker,
  history: externalHistory,
  status: externalStatus,
  onRangeChange,
  activeRange,
  showQuote = true,
  embedded = false,
}: PriceTrendCardProps) {
  const [internalRange, setInternalRange] = useState<TrendRange>("1y");
  const [internalHistory, setInternalHistory] = useState<StockHistory | null>(null);
  const [internalStatus, setInternalStatus] = useState<EvidenceStatus>("idle");

  const fillId = useId();
  const [inspect, setInspect] = useState<number | null>(null);
  const [averages, setAverages] = useState(false);
  const range = activeRange ?? internalRange;
  const history = externalHistory ?? internalHistory;
  const status = externalStatus ?? internalStatus;

  const setRange = onRangeChange ?? setInternalRange;

  useEffect(() => {
    // If external history is provided, skip internal fetch (MarketPanel owns the request).
    if (externalHistory !== undefined) return;
    setInternalHistory(null);
    let cancelled = false;
    const controller = new AbortController();

    async function load() {
      setInternalStatus("loading");
      try {
        // Shared cache/dedupe — concurrent company cards for the same ticker+range
        // share one in-flight /api/market/history call.
        const historyPayload = await fetchMarketHistory(ticker, range, {
          reason: "initial",
          signal: controller.signal,
        });
        if (cancelled) return;
        setInternalHistory(historyPayload);
        setInternalStatus(historyPayload.points.length >= 2 ? "success" : "empty");
      } catch {
        if (cancelled) return;
        setInternalHistory(null);
        setInternalStatus("error");
      }
    }

    void load();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [ticker, range, externalHistory]);

  const geometry = useMemo(
    () => chartGeometry(history?.points ?? [], range),
    [history, range],
  );
  const [highlight, setHighlight] = useState(false);
  const dip = useMemo(() => embedded && geometry ? largestDecline(geometry.closes) : null, [embedded, geometry]);
  const xAt = (index: number) => PLOT_LEFT + index / Math.max(1, (geometry?.closes.length ?? 1) - 1) * (PLOT_RIGHT - PLOT_LEFT);
  const selected = inspect === null ? null : history?.points[inspect];
  const markerX = selected && inspect !== null ? xAt(inspect) : null;
  const declinePath = useMemo(() => {
    if (!geometry || !highlight || !dip || dip.percent === 0) return "";
    return buildSeriesPath(geometry.closes.map((close, i) =>
      i >= dip.start && i <= dip.end ? close : null
    ), geometry.domainMin, geometry.domainMax);
  }, [geometry, highlight, dip]);
  const isPositive = (history?.change ?? 0) >= 0;

  // Compute SMA overlays
  const smaPaths = useMemo(() => {
    if (!history || !geometry || range === "1d" || range === "1w") return { sma50: "", sma200: "" };
    const closes = geometry.closes;

    const sma50Values = computeSma(closes, 50);
    const sma200Values = computeSma(closes, 200);

    return {
      sma50: buildSeriesPath(sma50Values, geometry.domainMin, geometry.domainMax),
      sma200: buildSeriesPath(sma200Values, geometry.domainMin, geometry.domainMax),
    };
  }, [history, geometry, range]);

  const moveTone = status === "success"
    ? (isPositive ? "up" : "down")
    : "quiet";
  const trendSummary = useMemo(() => {
    if (!history || !geometry) return null;
    const high = history.fiftyTwoWeekHigh;
    const low = history.fiftyTwoWeekLow;
    if (range === "1y" && high != null && low != null && high > low) {
      const position = Math.round(((geometry.endPrice - low) / (high - low)) * 100);
      return `${formatPrice(geometry.endPrice)} is ${Math.max(0, Math.min(100, position))}% of the way from the 52-week low to the high of ${formatPrice(high)}.`;
    }
    return `${ticker} moved ${formatPercent(history.changePercent)} over the selected period.`;
  }, [geometry, history, range, ticker]);

  const shellClass = embedded
    ? "price-trend-card price-trend-card--embedded"
    : `price-trend-card ${inkBoxClass("quiet")}`;

  return (
    <section className={shellClass} aria-label={`${ticker} price trend`}>
      <div className="price-trend-top">
        {showQuote ? (
          <div className="price-trend-quote">
            <strong>{history?.endPrice ? formatPrice(history.endPrice) : status === "loading" ? "Loading market tape" : "Trend unavailable"}</strong>
            {status === "success" ? (
              <span className={inkChipClass(moveTone)}>
                {formatChange(history?.change)}
                <span aria-hidden="true"> · </span>
                {formatPercent(history?.changePercent)}
              </span>
            ) : null}
          </div>
        ) : (
          <span className="price-trend-label">Price history</span>
        )}
        <div className={`price-range-tabs${embedded ? " price-range-tabs--end" : ""}`} aria-label="Price range">
          {RANGES.map((option) => (
            <button
              aria-pressed={range === option.value}
              className={range === option.value ? "active" : ""}
              key={option.value}
              onClick={() => { setHighlight(false); setInspect(null); setRange(option.value); }}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {embedded && status === "success" && history && geometry && (
        <div className="quote-period">
          <div>
            <strong>{selected ? formatPrice(selected.close) : formatPercent(history.changePercent)}</strong>
            <span>{selected ? pointStamp(selected.date, range) : "Period change"}</span>
          </div>
          <div><strong>{formatPrice(Math.min(...geometry.closes))}</strong><span>Period low</span></div>
          <div><strong>{formatPrice(Math.max(...geometry.closes))}</strong><span>Period high</span></div>
        </div>
      )}
      {geometry && status === "success" ? (
        <div className="price-chart-reading">
          <div className="price-chart-legend" aria-label="Chart legend">
            <span><i className="is-price" />Price</span>
            {(!embedded || averages) && smaPaths.sma50 ? <span><i className="is-sma50" />50-day average</span> : null}
            {(!embedded || averages) && smaPaths.sma200 ? <span><i className="is-sma200" />200-day average</span> : null}
          </div>
          {embedded && smaPaths.sma50 ? (
            <button className="quote-averages" type="button" aria-pressed={averages} onClick={() => setAverages(!averages)}>
              {averages ? "Hide" : "Show"} moving averages
            </button>
          ) : !embedded && trendSummary ? <p>{trendSummary}</p> : null}
        </div>
      ) : null}

      <div className={`price-chart ${isPositive ? "positive" : "negative"} ${status === "loading" ? "loading" : ""}`}>
        {status === "loading" ? (
          <div className="price-chart-build" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
          </div>
        ) : geometry ? (
          <>
            <svg role="img" aria-label={`${ticker} price chart with price levels`} preserveAspectRatio="none" viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}>
              <title>{`${ticker} price from ${geometry.startLabel} to ${geometry.endLabel}, ending at ${formatPrice(geometry.endPrice)}`}</title>
              {geometry.ticks.map((tick, index) => (
                <line className="price-chart-level" key={`${tick.value}-${index}`} x1={PLOT_LEFT} x2={PLOT_RIGHT} y1={tick.y} y2={tick.y} />
              ))}
              {(!embedded || averages) && smaPaths.sma200 ? <path className="price-chart-sma200" d={smaPaths.sma200} /> : null}
              {(!embedded || averages) && smaPaths.sma50 ? <path className="price-chart-sma50" d={smaPaths.sma50} /> : null}
              {embedded ? <>
                <defs><linearGradient id={fillId} x2="0" y2="1">
                  <stop stopColor="#58afff" stopOpacity=".34" />
                  <stop offset="1" stopColor="#58afff" stopOpacity=".01" />
                </linearGradient></defs>
                <path fill={`url(#${fillId})`} d={`${geometry.path} L ${PLOT_RIGHT} ${PLOT_BOTTOM} H ${PLOT_LEFT} Z`} />
                {markerX !== null && <line x1={markerX} x2={markerX} y1={PLOT_TOP} y2={PLOT_BOTTOM} stroke="#dceaff" vectorEffect="non-scaling-stroke" />}
              </> : <path className="price-chart-glow" d={geometry.path} />}
              <path className="price-chart-line" d={geometry.path} />
              {declinePath && <path d={declinePath} fill="none" stroke="#ff987f" strokeWidth="3"
                strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
              <line className="price-chart-current-guide" x1={PLOT_RIGHT} x2={CHART_WIDTH - 7} y1={geometry.endY} y2={geometry.endY} />
              <circle className="price-chart-current-dot" cx={PLOT_RIGHT} cy={geometry.endY} r="3.4" />
            </svg>
            {embedded && history && <input type="range" className="quote-probe"
              aria-label={`Inspect ${ticker} price`} min={0} max={geometry.closes.length-1}
              value={selected ? inspect! : geometry.closes.length-1}
              aria-valuetext={`${selected?.date ?? geometry.endLabel} ${formatPrice(selected?.close ?? geometry.endPrice)}`}
              style={{left: PLOT_LEFT/CHART_WIDTH*100+"%", width:(PLOT_RIGHT-PLOT_LEFT)/CHART_WIDTH*100+"%"}}
              onChange={e=>setInspect(Number(e.target.value))}
              onFocus={()=>setInspect(geometry.closes.length-1)} onBlur={()=>setInspect(null)}
              onPointerMove={e=>{
                if(e.pointerType !== "mouse") return;
                const bounds=e.currentTarget.getBoundingClientRect();
                setInspect(Math.round((e.clientX-bounds.left)/bounds.width*(geometry.closes.length-1)));
              }}
              onPointerLeave={e=>{if(e.pointerType === "mouse") setInspect(null);}}
            />}
            <div className="price-chart-scale" aria-hidden="true">
              {geometry.ticks.map((tick, index) => (
                <span key={`${tick.value}-${index}`} style={{ top: `${(tick.y / CHART_HEIGHT) * 100}%`, visibility: embedded && Math.abs(tick.y-geometry.labelY)<15 ? "hidden" : undefined }}>
                  {formatPrice(tick.value)}
                </span>
              ))}
            </div>
            <span
              className="price-chart-current-label"
              style={{ top: `${(geometry.labelY / CHART_HEIGHT) * 100}%` }}
              aria-hidden="true"
            >
              {formatPrice(geometry.endPrice)}
            </span>
            <div className="price-chart-dates" aria-hidden="true">
              <span>{geometry.startLabel}</span>
              <span>{geometry.endLabel}</span>
            </div>
          </>
        ) : (
          <span className="price-chart-empty">Market chart unavailable right now.</span>
        )}
      </div>
      {dip && history && geometry && status === "success" && (
        <div className="quote-decline">
          {dip.percent === 0 ? <span>No decline between sampled prices.</span> : <>
            <button type="button" aria-pressed={highlight} onClick={()=>setHighlight(!highlight)}>
              <span>Biggest drop <strong>−{dip.percent.toFixed(2)}%</strong></span>
              <span>{highlight ? 'Hide' : 'Show'} on chart</span>
            </button>
            {highlight && <p>{formatPrice(geometry.closes[dip.start])} ({pointStamp(history.points[dip.start].date,range)}) → {formatPrice(geometry.closes[dip.end])} ({pointStamp(history.points[dip.end].date,range)}). The highlighted line shows the largest fall from a peak to a later low in the chart data.</p>}
          </>}
        </div>
      )}
    </section>
  );
}
