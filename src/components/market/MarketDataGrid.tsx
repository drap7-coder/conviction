"use client";

import { useId, useState } from "react";
import Link from "next/link";
import type { PulseGlobalMarket } from "@/app/api/market/pulse/route";
import {
  fmtDollarPrice,
  fmtPercent,
  fmtSignedDollar,
  isFiniteNumber,
} from "@/lib/display/format";
import {
  buildSparklineGeometry,
  sparklineValuesFromQuote,
} from "@/lib/display/sparkline";
import { companyDetailHref } from "@/lib/market/company-detail-href";
import { sessionQuoteTone } from "@/components/market/SessionQuoteStack";

export type MarketGridSessionPill = "PM" | "AH" | null;

const SPARK_W = 260;
const SPARK_H = 90;
const SPARK_PAD = 5;

export function marketGridSessionPill(
  sessionLabel: string | null | undefined,
): MarketGridSessionPill {
  if (sessionLabel === "Pre-Market") return "PM";
  if (sessionLabel === "After Hours") return "AH";
  return null;
}

function toneClass(change: number | null | undefined): string {
  return `is-${sessionQuoteTone(change)}`;
}

/** Previous close: RTH print in extended hours; otherwise last − regular $ change. */
export function marketGridPreviousClose(market: PulseGlobalMarket): number | null {
  const pill = marketGridSessionPill(market.sessionLabel);
  if (pill) {
    const rth = market.regularPrice ?? market.price;
    return isFiniteNumber(rth) ? rth : null;
  }
  if (isFiniteNumber(market.price) && isFiniteNumber(market.regularChange)) {
    return market.price - market.regularChange;
  }
  return isFiniteNumber(market.regularPrice) ? market.regularPrice : null;
}

function rowLabel(market: PulseGlobalMarket, showSession: boolean): string {
  const pill = showSession ? marketGridSessionPill(market.sessionLabel) : null;
  const prev = marketGridPreviousClose(market);
  if (pill) {
    const extended = market.extendedNoTrades
      ? "No trades"
      : `${fmtDollarPrice(market.extendedPrice ?? null)} ${fmtSignedDollar(market.extendedChange ?? null)} ${fmtPercent(market.extendedChangePercent ?? null, 2)}`;
    return `${market.name} ${market.ticker}, ${pill} ${extended}, previous close ${fmtDollarPrice(prev)}`;
  }
  const last = fmtDollarPrice(market.price);
  const change = `${fmtSignedDollar(market.regularChange ?? null)} ${fmtPercent(market.regularChangePercent ?? market.changePercent, 2)}`;
  return `${market.name} ${market.ticker}, ${last}, ${change}, previous close ${fmtDollarPrice(prev)}`;
}

function MarketGridSpark({
  history,
}: {
  history: PulseGlobalMarket["history"];
}) {
  const fillId = useId();
  const values = sparklineValuesFromQuote({
    sparkline: history,
    limit: 15,
  });
  const geometry = values.length >= 2 ? buildSparklineGeometry(values, SPARK_W, SPARK_H, SPARK_PAD) : null;
  if (!geometry) {
    return <span className="pulse-no-history">History unavailable</span>;
  }
  return (
    <svg
      className="market-data-grid-spark"
      viewBox={`0 0 ${SPARK_W} ${SPARK_H}`}
      width={SPARK_W}
      height={SPARK_H}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs><linearGradient id={fillId} x2="0" y2="1">
        <stop stopColor="currentColor" stopOpacity=".3" />
        <stop offset="1" stopColor="currentColor" stopOpacity=".01" />
      </linearGradient></defs>
      <path
        d={`${geometry.path} L${SPARK_W - SPARK_PAD} ${SPARK_H - SPARK_PAD} L${SPARK_PAD} ${SPARK_H - SPARK_PAD} Z`}
        fill={`url(#${fillId})`}
      />
      <path
        d={geometry.path}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle
        cx={geometry.lastX}
        cy={geometry.lastY}
        r="3"
        fill="currentColor"
        className="market-data-grid-spark-point"
      />
    </svg>
  );
}

/**
 * High-density ops table for Pulse / Home boards.
 * Columns: Name (+ spark) · Last · Net · % · Session pill · Previous close.
 */
export function MarketDataGrid({
  rows,
  showSessionMoves = false,
  caption,
}: {
  rows: PulseGlobalMarket[];
  showSessionMoves?: boolean;
  caption?: string;
}) {
  const [details, setDetails] = useState(false);
  if (rows.length === 0) return null;

  return (
    <div className="pulse-chart-group" data-details={details}>
      <button type="button" className="pulse-price-toggle" aria-pressed={details}
        aria-label={`${caption ?? "Market"} price details`} onClick={() => setDetails(!details)}>
        {details ? "Hide price details −" : "Show price details +"}
      </button>
      <div className="market-data-grid surface-well is-tactical" role="table" aria-label={caption ?? "Market data"}>
        <div className="market-data-grid-row is-head" role="row">
          <span role="columnheader">Name</span>
          <span role="columnheader" className="market-data-grid-spark-head">
            Trend
          </span>
          <span role="columnheader">Last</span>
          <span role="columnheader">Net</span>
          <span role="columnheader">%</span>
          <span role="columnheader">Sess</span>
          <span role="columnheader">Prev</span>
        </div>
        {rows.map((market) => {
          const href = companyDetailHref(market.ticker);
          const pill = showSessionMoves ? marketGridSessionPill(market.sessionLabel) : null;
          const noExtendedTrades = Boolean(pill) && (market.extendedNoTrades || !isFiniteNumber(market.extendedPrice));
          const promote = Boolean(pill) && !noExtendedTrades && isFiniteNumber(market.extendedPrice);
          const last = noExtendedTrades ? null : promote ? market.extendedPrice ?? null : market.price;
          const net = noExtendedTrades ? null : promote ? market.extendedChange ?? null : market.regularChange ?? null;
          const pct = noExtendedTrades ? null : promote
            ? market.extendedChangePercent ?? null
            : market.regularChangePercent ?? market.changePercent;
          const rowTone = toneClass(pct);
          const prev = marketGridPreviousClose(market);
          const label = rowLabel(market, showSessionMoves);
          const cells = (
            <>
              <span role="cell" className="market-data-grid-name">
                <strong>{market.name}</strong>
                <small className="tnum">{market.ticker}</small>
              </span>
              <span role="cell" className="market-data-grid-spark-cell">
                <MarketGridSpark
                  history={market.history}
                />
              </span>
              <span role="cell" className="market-data-grid-num tnum">
                {fmtDollarPrice(last)}
              </span>
              <span role="cell" className={`market-data-grid-num tnum ${toneClass(net)}`}>
                {fmtSignedDollar(net)}
              </span>
              <span role="cell" className={`market-data-grid-num tnum ${rowTone}`}>
                {isFiniteNumber(pct) && <strong>{rowTone === "is-up" ? "↑ Up" : rowTone === "is-down" ? "↓ Down" : "Flat"}</strong>}
                {fmtPercent(pct, 2)}
              </span>
              <span role="cell" className="market-data-grid-sess">
                {pill ? (
                  <span
                    className={`market-data-grid-pill${market.extendedNoTrades ? " is-quiet" : ""}`}
                    aria-label={pill === "PM" ? "Pre-Market" : "After Hours"}
                  >
                    {pill === "PM" ? "Pre-market" : "After hours"}{market.extendedNoTrades ? " · No trades" : ""}
                  </span>
                ) : (
                  <span className="market-data-grid-pill is-idle">—</span>
                )}
              </span>
              <span role="cell" className="market-data-grid-num tnum is-prev">
                {fmtDollarPrice(prev)}
              </span>
            </>
          );
          return href ? (
            <Link
              key={market.ticker}
              href={href}
              className={`market-data-grid-row ${rowTone}`}
              role="row"
              aria-label={label}
            >
              {cells}
            </Link>
          ) : (
            <div key={market.ticker} className={`market-data-grid-row ${rowTone}`} role="row" aria-label={label}>
              {cells}
            </div>
          );
        })}
      </div>
    </div>
  );
}
