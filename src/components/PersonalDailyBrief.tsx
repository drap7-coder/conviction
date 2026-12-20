"use client";

import { StoryLens } from "@/components/StoryLens";
import Link from "next/link";
import { BriefIntelligence } from "@/components/BriefIntelligence";
import { BriefQuantOverlay } from "@/components/BriefQuantOverlay";
import { useEffect, useState } from "react";
import { fetchJsonWithTimeout } from "@/app/components/evidence-request";
import { briefContext, briefNames } from "@/lib/watchlist/daily-brief";
import {
  BRIEF_BATCH_SIZE, BRIEF_CACHE_MS,
  createBriefLoader,
  type BriefCoverage,
  type BriefNews,
} from "@/lib/watchlist/brief-coverage";
import { useBriefReading } from "./useBriefReading";
import { storyId } from "@/lib/watchlist/reading";
import { recordMorning, trackProductEvent } from "@/lib/product-analytics";

type BriefView = "narrative" | "quant";

const newsLoader = createBriefLoader((ticker, signal) =>
  fetchJsonWithTimeout<BriefNews>(
    `/api/evidence/news?ticker=${encodeURIComponent(ticker)}`,
    10000,
    signal,
  ),
);

const EMPTY_COVERAGE: BriefCoverage = {
  stories: [],
  checked: [],
  failed: [],
  fetchedAt: null,
};

function coverageTime(value: number) {
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

export function PersonalDailyBrief({
  tickers,
  held,
  loading,
  portfolioError = false,
  watchlistError = false,
  onRetryWatchlist,
}: {
  tickers: string[];
  held: string[];
  portfolioError?: boolean;
  loading: boolean;
  watchlistError?: boolean;
  onRetryWatchlist?: () => void;
}) {
  const [retry, setRetry] = useState(0);
  const [coverageLimit, setCoverageLimit] = useState(BRIEF_BATCH_SIZE);
  const [view, setView] = useState<BriefView>("narrative");
  const [result, setResult] = useState<(BriefCoverage & { key: string }) | null>(null);

  const names = briefNames(held, tickers);
  const [focus, setFocus] = useState("");
  const [focusError, setFocusError] = useState(false);
  const focusKey = "iqbulls-brief-focus";
  useEffect(() => {
    try { setFocus(localStorage.getItem(focusKey) ?? ""); } catch { setFocusError(true); }
  }, []);
  const lead = names.find(name => name.ticker === focus)?.ticker ?? "";
  const covered = names.slice(0, coverageLimit);
  const priority = names.find(name => name.ticker === lead);
  if (priority && !covered.includes(priority)) covered[coverageLimit - 1] = priority;
  const key = JSON.stringify(covered);
  const ready = !loading;

  useEffect(() => {
    if (!ready) return;
    const controller = new AbortController();
    const selected = JSON.parse(key) as ReturnType<typeof briefNames>;
    if (selected.length === 0) {
      setResult({ key, ...EMPTY_COVERAGE });
      return;
    }
    void newsLoader
      .load(selected, controller.signal)
      .then((coverage) => {
        if (controller.signal.aborted) return;
        setResult({ key, ...coverage });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setResult({
            key,
            stories: [],
            checked: [],
            failed: selected.map((name) => name.ticker),
            fetchedAt: null,
          });
        }
      });
    return () => controller.abort();
  }, [key, ready, retry]);

  const current = result?.key === key ? result : null;
  const reading = useBriefReading(view === "narrative" ? current?.stories : undefined, lead);
  useEffect(() => {
    function resume() {
      if (!document.hidden && (!current?.fetchedAt || Date.now() - current.fetchedAt >= BRIEF_CACHE_MS)) {
        setResult(null);
        setRetry(n => n + 1);
      }
    }
    document.addEventListener("visibilitychange", resume);
    return () => document.removeEventListener("visibilitychange", resume);
  }, [current]);
  const leadStory = current?.stories.find(story => story.ticker === lead);
  const freshNames = reading.ordered.filter(reading.fresh).map(s => s.ticker);
  function openReport() {
    recordMorning(true);
    trackProductEvent("brief_evidence_opened");
  }

  const busy = !ready || (covered.length > 0 && !current);
  const emptyScope =
    ready && names.length === 0 && !portfolioError && !watchlistError;

  function refresh() {
    if (watchlistError || portfolioError) onRetryWatchlist?.();
    newsLoader.invalidate(covered.map((name) => name.ticker));
    setResult(null);
    setRetry((n) => n + 1);
  }

  return (
    <section className="personal-brief" aria-labelledby="personal-brief-heading" aria-busy={busy}>
      <header className="personal-brief-header">
        <div>
          <h2 id="personal-brief-heading">Your daily brief</h2>
          <p role="status">{view === "narrative" && reading.returning && current?.stories.length
            ? freshNames.length ? `New to you · ${freshNames.join(" · ")}` : "You’re caught up on these reports."
            : reading.ordered.length ? `In this brief · ${reading.ordered.map(s => s.ticker).join(" · ")}` : "Your holdings and the companies you follow."}</p>
          {reading.localOnly && <small>Reading history unavailable on this browser.</small>}
        </div>
        <div className="personal-brief-header-tools">
          {names.length > 0 ? (
            <div className="personal-brief-view" role="group" aria-label="Brief view">
              <button
                type="button"
                className={view === "narrative" ? "is-active" : undefined}
                aria-pressed={view === "narrative"}
                onClick={() => setView("narrative")}
              >
                Brief
              </button>
              <button
                type="button"
                className={view === "quant" ? "is-active" : undefined}
                aria-pressed={view === "quant"}
                onClick={() => setView("quant")}
              >
                Analytics
              </button>
            </div>
          ) : null}
          {names.length > 0 ? (
            <Link href="/portfolio?view=watchlist" className="personal-brief-edit">
              Edit companies →
            </Link>
          ) : null}
        </div>
      </header>

      {busy ? (
        <p className="personal-brief-loading" role="status">
          Checking recent company news…
        </p>
      ) : null}

      {emptyScope ? (
        <>
          <div className="personal-brief-empty personal-brief-cta">
            <h3>Start with a company you care about.</h3>
            <p>Your brief starts with the first name. No account required.</p>
            <Link
              href="/portfolio?view=watchlist"
              className="brief-link"
              onClick={() => trackProductEvent("brief_setup_started")}
            >
              Build your watchlist →
            </Link>
          </div>
          <BriefIntelligence names={[]} coverage={EMPTY_COVERAGE} scaffold />
        </>
      ) : null}

      {!busy && !emptyScope ? (
        <>
          {view === "quant" ? (
            <BriefQuantOverlay names={covered} />
          ) : (
            <>
              {names.length > 0 && <div className="brief-focus">
                <label htmlFor="brief-priority">Check first</label>
                  <select id="brief-priority" value={lead} onChange={e => {
                    const value = e.target.value;
                    setFocus(value);
                    try { localStorage.setItem(focusKey, value); setFocusError(false); }
                    catch { setFocusError(true); }
                  }}>
                    <option value="">Holdings first</option>
                    {names.map(({ticker}) => <option key={ticker} value={ticker}>{ticker}</option>)}
                  </select>
                <span role="status">{focusError ? "Preference unavailable on this browser." :
                  !lead ? "Pick a company to lead when there’s a new report." :
                  !current?.checked.includes(lead) ? `${lead} coverage unavailable. Try refreshing.` :
                  !leadStory ? `No distinct ${lead} report in this selection.` :
                  reading.fresh(leadStory) ? null :
                  `You’ve seen the latest ${lead} report in this brief.`}</span>
              </div>}
              <div className="personal-brief-trust" role="status">
                <span>
                  Last 48 hours · {current?.checked.length ?? 0} of {names.length} names checked
                </span>
                {current?.fetchedAt != null ? (
                  <time dateTime={new Date(current.fetchedAt).toISOString()}>
                    Coverage fetched {coverageTime(current.fetchedAt)}
                  </time>
                ) : null}
              </div>
              {current?.stories.length ? (
                <div className="personal-brief-stories" ref={reading.list}>
                  {reading.ordered.map((story, index) => {
                    const {ticker, held:isHeld, event} = story;
                    const id = storyId(story);
                    const read = reading.read.includes(id);
                    return (
                    <article key={id} data-report={id} data-read={read} className={index === 0 ? "is-lead" : undefined}>
                      <div className="personal-brief-meta">
                        <span className="personal-brief-index">
                          {read ? "Read" : reading.returning && reading.fresh(story) ? "New" : "Report"}
                        </span>
                        <span>{ticker}</span>
                        <span>{isHeld ? "You own" : "You watch"}</span>
                      </div>
                      <h3><a className="report-title" href={event.sourceUrl} target="_blank" rel="noopener noreferrer"
                        onClick={openReport}>
                        {event.title}<span className="sr-only"> (opens in a new tab)</span>
                      </a></h3>
                      <StoryLens text={event.title} ticker={ticker} />
                      <details>
                        <summary>Why it matters</summary>
                        {event.summary ? <p>{event.summary}</p> : null}
                        <p>{briefContext(event, ticker)}</p>
                      </details>
                      <footer>
                        <span>
                          {event.metadata?.publisher || "Source report"} ·{" "}
                          <time dateTime={event.date}>
                            {new Date(event.date).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric", hour:"numeric", minute:"2-digit", timeZoneName:"short",
                            })}
                          </time>
                        </span>
                        <a
                          href={event.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={openReport}
                        >
                          Read source ↗
                        </a>
                        <Link
                          href={`/companies/${encodeURIComponent(ticker)}`}
                          onClick={openReport}
                        >
                          Research {ticker} →
                        </Link>
                        <button className="read-action" type="button" aria-pressed={read} onClick={()=>reading.toggle(id)}>
                          {read ? "✓ Read · Undo" : "Mark as read"}
                        </button>
                      </footer>
                    </article>
                  )})}
                </div>
              ) : (
                <div className="personal-brief-empty">
                  <h3>
                    {current?.checked.length
                      ? "No recent reports in the checked names."
                      : "Coverage is unavailable right now."}
                  </h3>
                  <p>
                    {current?.checked.length
                      ? "No sourced stories from the last 48 hours were returned. This does not mean nothing has changed."
                      : "We could not verify recent reporting. Your saved companies are unchanged."}
                  </p>
                </div>
              )}
              {current && names.length > 0 ? (
                <details className="personal-brief-coverage"><summary>Explore coverage and signals</summary>
                  <BriefIntelligence names={names} coverage={current} />
                </details>
              ) : null}
              {portfolioError || watchlistError || Boolean(current?.failed.length) ? (
                <p role="status" className="personal-brief-warning">
                  {portfolioError ? "Holdings could not be loaded. " : ""}
                  {watchlistError ? "Watchlist sync is unavailable. " : ""}
                  {current?.failed.length
                    ? `News unavailable: ${current.failed.join(", ")}. `
                    : ""}
                  Coverage is incomplete.
                </p>
              ) : null}
              <div className="personal-brief-actions">
                {names.length > covered.length ? (
                  <button
                    type="button"
                    onClick={() => setCoverageLimit((n) => n + BRIEF_BATCH_SIZE)}
                  >
                    Check next {Math.min(BRIEF_BATCH_SIZE, names.length - covered.length)} names →
                  </button>
                ) : null}
                <button type="button" onClick={refresh}>
                  Refresh coverage
                </button>
              </div>
              {covered.length ? (
                <details className="personal-brief-coverage">
                  <summary>Coverage details</summary>
                  <p>Checked: {current?.checked.join(", ") || "None"}.</p>
                  <p>
                    Seen and read reports are remembered on this browser. Your priority company is saved on this browser. After that we check holdings, then watched companies, in groups of six. Only three
                    recent reports are shown. Coverage is cached for up to 15 minutes; the time above
                    is the oldest successful fetch in this brief, not a live-news timestamp. News may
                    be delayed or incomplete.
                  </p>
                </details>
              ) : null}
            </>
          )}
        </>
      ) : null}
    </section>
  );
}
