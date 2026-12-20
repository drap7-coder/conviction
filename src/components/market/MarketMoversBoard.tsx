"use client";

import { MoverContext } from "./MoverContext";
import Link from "next/link";
import type { ReactNode } from "react";
import { LogoDisplay } from "@/app/components/LogoDisplay";
import { fmtDollarPrice, fmtPercent, fmtSignedDollar, isFiniteNumber } from "@/lib/display/format";
import { companyDetailHref } from "@/lib/market/company-detail-href";
import { type MarketMoverRow } from "@/lib/market/market-movers";
import { SessionQuoteStack, sessionQuoteTone } from "@/components/market/SessionQuoteStack";

function MoverCard({
  title,
  rows,
  emptyLabel,
  sessionLabel = null,
  headerAction = null,
  showWhenEmpty = false,
}: {
  title: string;
  rows: MarketMoverRow[];
  emptyLabel: string;
  sessionLabel?: string | null;
  headerAction?: ReactNode;
  showWhenEmpty?: boolean;
}) {
  if (rows.length === 0 && !showWhenEmpty) return null;
  const tone = title === "Gainers" || title === "Leaders" ? "gainers"
    : title === "Losers" || title === "Laggards" ? "losers"
      : "volume";
  const description = tone === "gainers" ? "Strongest price momentum"
    : tone === "losers" ? "Weakest price momentum"
      : "Where trading is concentrated";

  return (
    <section
      className={`market-heatmap-shell pulse-index-board pulse-movers-card pulse-board-tone-${tone}`}
      aria-label={title}
    >
      <div className="market-heatmap-copy">
        <div className="market-panel-header pulse-index-board-head">
          <div className="pulse-index-board-title-row">
            <div>
              <h2>{title}</h2>
              <p>{description}</p>
            </div>
            {sessionLabel ? (
              <span className="pulse-index-session" aria-label={`${sessionLabel} session`}>
                <i className="pulse-index-session-dot" aria-hidden="true" />
                {sessionLabel}
              </span>
            ) : null}
          </div>
          {headerAction ? <div className="pulse-index-board-action">{headerAction}</div> : null}
        </div>
      </div>
      <div className="surface-well pulse-movers-well">
        {rows.length === 0 ? (
          <p className="pulse-movers-empty">{emptyLabel}</p>
        ) : (
          <ol className="pulse-movers-list">
            {rows.map((row, index) => {
              const href = companyDetailHref(row.ticker);
              const extendedLabel =
                row.sessionLabel === "Pre-Market" || row.sessionLabel === "After Hours"
                  ? row.sessionLabel
                  : null;
              const priorClose = Boolean(row.priorCloseSecondary);
              const primaryPercent = extendedLabel && !row.extendedNoTrades && !priorClose
                ? row.extendedChangePercent
                : row.changePercent;
              const rowTone = `is-${sessionQuoteTone(primaryPercent)}`;
              const changeLabel = `${fmtSignedDollar(row.change ?? null)} ${fmtPercent(row.changePercent, 2)}`;
              const extendedAria = extendedLabel
                ? row.extendedNoTrades
                  ? `${priorClose ? "Prior close" : extendedLabel} No trades`
                  : `${priorClose ? "Prior close" : extendedLabel} ${fmtDollarPrice(row.extendedPrice ?? null)} ${fmtSignedDollar(row.extendedChange ?? null)} ${fmtPercent(row.extendedChangePercent ?? null, 2)}`
                : null;
              const body = (
                <>
                  <span className="pulse-movers-logo" aria-hidden="true">
                    <LogoDisplay ticker={row.ticker} size="detail" />
                  </span>
                  <span className="pulse-movers-id">
                    <strong>{row.ticker}</strong>
                    <small>{row.name}</small>
                  </span>
                  <SessionQuoteStack
                    lastPrice={row.price ?? null}
                    change={row.change ?? null}
                    changePercent={row.changePercent}
                    extendedLabel={extendedLabel}
                    extendedPrice={row.extendedPrice ?? null}
                    extendedChange={row.extendedChange ?? null}
                    extendedChangePercent={row.extendedChangePercent ?? null}
                    extendedNoTrades={Boolean(row.extendedNoTrades)}
                    priorCloseSecondary={priorClose}
                    activeSessionPrimary={Boolean(extendedLabel)}
                    compact
                  />
                </>
              );
              const aria = [
                row.ticker,
                row.name,
                fmtDollarPrice(row.price ?? null),
                changeLabel,
                extendedAria,
              ].filter(Boolean).join(", ");
              return (
                <li key={row.ticker}>
                  <span className="move-rank">#{index+1}</span>
                  {href ? (
                    <Link href={href} className={`pulse-movers-row ${rowTone}`} aria-label={aria}>
                      {body}
                    </Link>
                  ) : (
                    <div className={`pulse-movers-row ${rowTone}`} aria-label={aria}>
                      {body}
                    </div>
                  )}
                  <MoverContext ticker={row.ticker} />
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}

export function MarketMoversBoard({
  title = "Market Movers",
  top,
  bottom,
  volume = [],
  sessionLabel = null,
  headerAction = null,
  footer = null,
  showWhenEmpty = false,
  topEmptyLabel = "No names in this column.",
  bottomEmptyLabel = "No names in this column.",
  volumeEmptyLabel = "No volume leaders yet.",
  /** Hide one column when a performance slicer focuses Leaders or Laggards. */
  columns = "both",
  showVolume = false,
}: {
  title?: string;
  top: MarketMoverRow[];
  bottom: MarketMoverRow[];
  volume?: MarketMoverRow[];
  sessionLabel?: string | null;
  headerAction?: ReactNode;
  footer?: ReactNode;
  /** Keep the shell when both columns are empty (e.g. watchlist waiting on quotes). */
  showWhenEmpty?: boolean;
  topEmptyLabel?: string;
  bottomEmptyLabel?: string;
  volumeEmptyLabel?: string;
  columns?: "both" | "top" | "bottom";
  /** Pulse Movers shows a third Highest volume card. */
  showVolume?: boolean;
}) {
  const showTop = columns !== "bottom";
  const showBottom = columns !== "top";
  const visibleTop = showTop ? top : [];
  const visibleBottom = showBottom ? bottom : [];
  const visibleVolume = showVolume ? volume : [];
  const anyRows = visibleTop.length > 0 || visibleBottom.length > 0 || visibleVolume.length > 0;
  if (!anyRows && !showWhenEmpty && !footer) return null;

  // First visible card carries the shared header action (Edit watchlist, etc.).
  let actionPlaced = false;
  function takeAction() {
    if (actionPlaced || !headerAction) return null;
    actionPlaced = true;
    return headerAction;
  }

  // Session chip only on the lead card so Markets-style boards stay quiet.
  let sessionPlaced = false;
  function takeSession() {
    if (sessionPlaced || !sessionLabel) return null;
    sessionPlaced = true;
    return sessionLabel;
  }

  return (
    <div className="pulse-movers-stack" aria-label={title}>
      {showTop ? (
        <MoverCard
          title={columns === "top" ? "Leaders" : "Gainers"}
          rows={visibleTop}
          emptyLabel={topEmptyLabel}
          sessionLabel={takeSession()}
          headerAction={takeAction()}
          showWhenEmpty={showWhenEmpty}
        />
      ) : null}
      {showBottom ? (
        <MoverCard
          title={columns === "bottom" ? "Laggards" : "Losers"}
          rows={visibleBottom}
          emptyLabel={bottomEmptyLabel}
          sessionLabel={takeSession()}
          headerAction={takeAction()}
          showWhenEmpty={showWhenEmpty}
        />
      ) : null}
      {showVolume ? (
        <MoverCard
          title="Highest volume"
          rows={visibleVolume}
          emptyLabel={volumeEmptyLabel}
          sessionLabel={takeSession()}
          headerAction={takeAction()}
          showWhenEmpty={false}
        />
      ) : null}
      {footer}
    </div>
  );
}

export function sessionLabelFromQuotes(
  labels: Array<string | null | undefined>,
): string | null {
  return labels.find((label): label is string => Boolean(label)) ?? null;
}

export function hasFiniteMove(changePercent: number | null | undefined): boolean {
  return isFiniteNumber(changePercent) && changePercent !== 0;
}
