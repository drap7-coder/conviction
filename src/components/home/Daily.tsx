"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PersonalDailyBrief } from "@/components/PersonalDailyBrief";
import { fetchJsonWithTimeout } from "@/app/components/evidence-request";
import { loadPositions, type PersistedPosition } from "@/lib/portfolio/persist";
import { trackProductEvent } from "@/lib/product-analytics";
import type { WatchlistEntry } from "@/lib/watchlist/types";
import { flushBrowserWatchlistWrite, writeBrowserWatchlistNow } from "@/lib/watchlist/sync-guard";
import s from "../Edition.module.css";

const starters: Record<string, string> = {
  AAPL: "Apple", NVDA: "Nvidia", DIS: "Disney", AMZN: "Amazon",
  MSFT: "Microsoft", TSLA: "Tesla", NFLX: "Netflix", JPM: "JPMorgan",
};
function localList(): WatchlistEntry[] {
  const entries = JSON.parse(localStorage.getItem("conviction-watchlist") || "[]");
  if (!Array.isArray(entries) || entries.some(entry => typeof entry?.ticker !== "string")) throw Error();
  return entries;
}
async function getNames() {
  const [portfolio, watch] = await Promise.allSettled([
    fetchJsonWithTimeout<{authenticated: boolean; positions?: PersistedPosition[]}>("/api/portfolio", 8000)
      .then(data => (data.authenticated ? data.positions ?? [] : loadPositions())
        .filter(p => p.shares > 0).map(p => p.ticker)),
    fetchJsonWithTimeout<{authenticated: boolean; entries?: WatchlistEntry[]}>("/api/watchlist", 8000)
      .then(data => ({guest: data.authenticated === false,
        names: (data.authenticated ? data.entries ?? [] : localList()).map(e => e.ticker)})),
  ]);
  return {
    held: portfolio.status === "fulfilled" ? portfolio.value : [],
    tickers: watch.status === "fulfilled" ? watch.value.names : [],
    guest: watch.status === "fulfilled" && watch.value.guest,
    portfolioError: portfolio.status === "rejected", watchlistError: watch.status === "rejected",
  };
}

export function Daily() {
  const [data, setData] = useState<Awaited<ReturnType<typeof getNames>>>();
  const [retry, setRetry] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = true;
    flushBrowserWatchlistWrite();
    void getNames().then(result => { if (current) setData(result); });
    return () => { current = false; };
  }, [retry]);
  if (!data) return <p role="status">Checking your watchlist…</p>;
  if (!data.guest || data.held.length || data.tickers.length || data.portfolioError)
    return <>
      <PersonalDailyBrief {...data} loading={false} onRetryWatchlist={() => { setData(undefined); setRetry(n => n+1); }} />
      {(data.held.length > 0 || data.tickers.length > 0) && <details>
        <summary className={s.gold}>Help shape IQBulls+</summary>
        <Membership/>
      </details>}
    </>;

  function save() {
    try {
      const old = localList();
      const added = picked.filter(t => !old.some(e => e.ticker === t));
      writeBrowserWatchlistNow([...old, ...added.map(ticker => ({
        ticker, companyName: starters[ticker], addedAt: new Date().toISOString(), status: "active" as const,
      }))]);
      const tickers = localList().map(e => e.ticker);
      if (!picked.every(t => tickers.includes(t))) throw Error();
      trackProductEvent("brief_created");
      setData(previous => previous && {...previous, tickers});
    } catch { setFailed(true); }
  }
  return <section className={s.panel} aria-label="Create a daily brief">
    <span className={s.kicker}>Your daily brief · {picked.length}/3</span>
    <h2>Which companies do you follow?</h2>
    <p>Pick up to three for recent reporting. Saved to your watchlist on this browser.</p>
    <div className={s.choices}>{Object.entries(starters).map(([ticker, name]) =>
      <button key={ticker} aria-pressed={picked.includes(ticker)} disabled={picked.length === 3 && !picked.includes(ticker)}
        onClick={() => {
          if (!picked.length) trackProductEvent("brief_setup_started");
          setPicked(picked.includes(ticker) ? picked.filter(t => t !== ticker) : [...picked,ticker]);
        }}>{picked.includes(ticker) ? "✓ " : "+ "}{name}</button>)}</div>
    <button className={s.primary} disabled={!picked.length} onClick={save}>Build my brief →</button>
    <Link href="/portfolio?view=watchlist">Search other companies</Link>
    {failed && <p role="alert">Couldn’t save changes. Check browser storage or try your watchlist.</p>}
  </section>;
}

function Membership() {
  const [choice, setChoice] = useState("");
  useEffect(() => {
    try { setChoice(localStorage.getItem("iqbulls-plus-voted") || ""); } catch { /* Optional preference */ }
  }, []);
  const panel = useRef<HTMLElement>(null);
  useEffect(()=>{
    if (!panel.current || choice) return;
    const observer = new IntersectionObserver(([entry])=>{
      if (entry.isIntersecting && entry.intersectionRatio>=.5) {
        trackProductEvent('plus_shown');
        observer.disconnect();
      }
    },{threshold:.5});
    observer.observe(panel.current);
    return ()=>observer.disconnect();
  },[choice]);
  if (choice === "yes") return <p>Thanks for sharing your preference.</p>;
  return <section className={s.panel} ref={panel}>
    <span className={s.gold}>IQBulls+ · Preview</span>
    <h2>Would you like this brief by email?</h2>
    <p>We’re considering scheduled delivery and alerts you choose. Which plan would you choose after a 14-day trial?</p>
    {choice ? <p role="status">Thanks for weighing in. No subscription or payment was created.</p> :
      <div className={s.choices}>{(["monthly","annual","free"] as const).map((plan,i) =>
        <button key={plan} onClick={() => { setChoice(plan);
          try { localStorage.setItem("iqbulls-plus-voted","yes"); } catch { /* Optional preference */ }
          trackProductEvent(`plus_${plan}`); }}>
          {["$9.99 monthly","$79 annually","Prefer free"][i]}</button>)}</div>}
    <p>Pricing survey only. No signup or charge. Your on-site brief and planning tools remain free.</p>
  </section>;
}
