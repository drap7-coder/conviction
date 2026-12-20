"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { PulseData, PulseGlobalMarket, PulseSector } from "@/app/api/market/pulse/route";
import { SectorBreadth } from "./SectorBreadth";
import { PageLoadingMotion } from "@/components/PageLoadingMotion";
import { SurfaceSlicer, type SurfaceSlicerOption } from "@/components/SurfaceSlicer";
import { MarketMovesPanel } from "@/components/market/MarketMovesPanel";
import {
  CommodityScoreboard,
  IndexScoreboard,
  InternationalScoreboard,
  SectorScoreboard,
} from "@/components/market/IndexScoreboard";
import { CryptoBoard } from "@/components/market/CryptoBoard";
import { pulseMacroGauges } from "@/lib/market/pulse-gauges";
import { trackProductEvent } from "@/lib/product-analytics";

type PulseView = "markets" | "movers" | "crypto" | "international";

const PULSE_VIEWS: SurfaceSlicerOption[] = [
  { id: "markets", label: "Overview" },
  { id: "movers", label: "Movers" },
  { id: "crypto", label: "Crypto" },
  { id: "international", label: "Intl" },
];

function parsePulseView(value: string | null | undefined): PulseView {
  if (value === "movers" || value === "crypto" || value === "international") return value;
  return "markets";
}

function sectorsToMarkets(sectors: PulseSector[]): PulseGlobalMarket[] {
  return sectors.map((sector) => ({
    ticker: sector.ticker,
    name: sector.name,
    changePercent: sector.changePercent,
    price: sector.regularPrice ?? sector.price,
    weight: sector.weight,
    category: "Sector",
    history: sector.history ?? [],
    regularPrice: sector.regularPrice ?? sector.price,
    regularChange: sector.regularChange ?? null,
    regularChangePercent: sector.regularChangePercent ?? null,
    extendedPrice: sector.extendedPrice ?? null,
    extendedChange: sector.extendedChange ?? null,
    extendedChangePercent: sector.extendedChangePercent ?? null,
    extendedNoTrades: sector.extendedNoTrades ?? false,
    sessionLabel: sector.sessionLabel ?? null,
  }));
}

const PULSE_REFRESH_MS = 60_000;

function PulseMarketBoardInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [view, setView] = useState<PulseView>(() =>
    parsePulseView(searchParams.get("view")),
  );
  const [data, setData] = useState<PulseData | null>(null);
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");

  useEffect(() => {
    setView(parsePulseView(searchParams.get("view")));
  }, [searchParams]);

  const isMovers = view === "movers";
  const moversTracked = useRef(false);
  useEffect(() => {
    if (view === "movers" && !moversTracked.current) {
      moversTracked.current = true;
      trackProductEvent("movers_opened");
    } else if (view !== "movers") {
      moversTracked.current = false;
    }
  }, [view]);

  useEffect(() => {
    if (isMovers) return;
    let cancelled = false;
    const controller = new AbortController();
    let timer: number | undefined;
    let nextRefresh = 0;
    function schedule() {
      window.clearTimeout(timer);
      if (cancelled || document.hidden) return;
      const delay = nextRefresh - Date.now();
      if (delay > 0) {
        timer = window.setTimeout(schedule, delay);
        return;
      }
      nextRefresh = Date.now() + PULSE_REFRESH_MS;
      timer = window.setTimeout(schedule, PULSE_REFRESH_MS);
      void load();
    }
    async function load() {
      try {
        const response = await fetch("/api/market/pulse", {
          cache: "no-store",
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15_000)]),
        });
        if (!response.ok) throw new Error("Market data unavailable");
        const payload = (await response.json()) as PulseData;
        if (!cancelled) {
          setData(payload);
          setStatus("success");
        }
      } catch (error) {
        if (
          !cancelled &&
          !(error instanceof DOMException && error.name === "AbortError")
        ) {
          setStatus("error");
        }
      }
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    window.addEventListener("focus", schedule);
    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("focus", schedule);
    };
  }, [isMovers]);

  function selectView(next: PulseView) {
    setView(next);
    const params = new URLSearchParams(searchParams.toString());
    if (next === "markets") params.delete("view");
    else params.set("view", next);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  const marketsByCategory = (category: string) =>
    data?.globalMarkets.filter((market) => market.category === category) ?? [];
  const majorIndexes = marketsByCategory("Major Index");
  const commodities = marketsByCategory("Commodity");
  const cryptoMarkets = marketsByCategory("Crypto");
  const internationalMarkets = marketsByCategory("International");
  const sectorMarkets = sectorsToMarkets(data?.sectors ?? []);
  const macroCards = pulseMacroGauges(data?.indicators ?? []);

  return (
    <section
      className="pulse-home-section pulse-market-glance"
      data-view={view}
      aria-label="Pulse market workspace"
    >
      <div className="pulse-ops-rail">
        <SurfaceSlicer
          label="Pulse market view"
          options={PULSE_VIEWS}
          activeId={view}
          onChange={(id) => selectView(parsePulseView(id))}
          className="pulse-view-slicer"
        />
      </div>
      {data && view === "markets" ? (
        <div className="pulse-ops-snapshot" aria-label="Market operating context">
          <div className="pulse-ops-session">
            <div>
              <small>Session</small>
              <strong>{data.sessionLabel ?? (data.regularOpen ? "Regular" : "Last close")}</strong>
              {data.quoteAsOf ? (
                <time className="pulse-ops-updated" dateTime={data.quoteAsOf}>
                  SPY · {new Date(data.quoteAsOf).toLocaleString("en-US", {timeZone:"America/New_York", month:"short", day:"numeric",hour:"numeric", minute:"2-digit"})} ET
                </time>
              ) : null}
            </div>
          </div>
          {macroCards.map((card) => (
            <div className={`pulse-ops-stat pulse-ops-stat--${card.id}`} key={card.id}>
              <small>{card.id === "yield" ? "Borrowing costs · 10Y" : card.id === "vix" ? "Expected volatility · VIX" : card.label}</small>
              <strong className="tnum">{card.value}</strong>
              <em>{card.status}</em>
            </div>
          ))}
        </div>
      ) : null}

      {!isMovers && status === "loading" ? (
        <PageLoadingMotion
          label="Loading pulse"
          compact
          showLabel={false}
          showSubtitle={false}
          speed="slow"
        />
      ) : null}
      {!isMovers && (status === "error" || (status === "success" && !data)) ? (
        <div className="market-empty" role="status">
          {data ? "A fresh update is unavailable. Showing the last successful snapshot." : "Market data is temporarily unavailable."}
        </div>
      ) : null}

      {data && view === "markets" ? (
        <>
          <SectorBreadth sectors={data.sectors ?? []} />
          <IndexScoreboard
            markets={majorIndexes}
            sessionLabel={data.sessionLabel}
          />
          <CommodityScoreboard markets={commodities} />
          <SectorScoreboard
            markets={sectorMarkets}
            sessionLabel={data.sessionLabel}
          />
        </>
      ) : null}

      {view === "movers" ? (
        <section
          id="market-moves"
          className="pulse-market-moves"
          aria-label="Market movers"
        >
          <MarketMovesPanel />
        </section>
      ) : null}

      {data && view === "crypto" ? <CryptoBoard markets={cryptoMarkets} /> : null}

      {data && view === "international" ? (
        <InternationalScoreboard markets={internationalMarkets} />
      ) : null}

    </section>
  );
}

export function PulseMarketBoard() {
  return (
    <Suspense
      fallback={
        <div className="pulse-home-section">
          <PageLoadingMotion
            label="Loading pulse"
            compact
            showLabel={false}
            showSubtitle={false}
            speed="slow"
          />
        </div>
      }
    >
      <PulseMarketBoardInner />
    </Suspense>
  );
}
