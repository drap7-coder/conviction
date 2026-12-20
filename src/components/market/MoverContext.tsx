"use client";
import { StoryLens } from "@/components/StoryLens";
import { useState } from "react";
import { fetchJsonWithTimeout } from "@/app/components/evidence-request";
import { trackProductEvent } from "@/lib/product-analytics";
import { briefContext, selectBriefStories, type BriefStory } from "@/lib/watchlist/daily-brief";
import type { BriefNews } from "@/lib/watchlist/brief-coverage";

export function MoverContext({ticker}: {ticker:string}) {
  const [story,setStory] = useState<BriefStory | null>();
  const [status,setStatus] = useState("idle");
  async function load() {
    if (status !== "idle" && status !== "failed") return;
    setStatus("loading");
    trackProductEvent("mover_context");
    try {
      const result = await fetchJsonWithTimeout<BriefNews>("/api/evidence/news?ticker="+encodeURIComponent(ticker),8000);
      if (!["success","empty"].includes(result.status)) throw Error();
      const [first] = selectBriefStories(result.events.map(event=>({event,ticker,held:false})));
      if (first) new URL(first.event.sourceUrl);
      setStory(first ?? null);
      setStatus("ready");
    } catch { setStatus("failed"); }
  }
  return <details className="move-report" onToggle={e=>{ if(e.currentTarget.open) void load(); }}>
    <summary>Behind the move<span className="sr-only"> for {ticker}</span></summary>
    {status === "failed" ? <button onClick={load}>News unavailable · Retry</button> :
      story ? <>
        <a href={story.event.sourceUrl} target="_blank" rel="noopener noreferrer">{story.event.title} ↗</a>
        <StoryLens text={story.event.title} ticker={ticker} />
        <p>{new URL(story.event.sourceUrl).hostname} · {new Date(story.event.date).toLocaleDateString()}</p>
        <p>{briefContext(story.event,ticker)}</p>
      </> : <p role="status">{story === null ? "No matching report in the past 48 hours. The cause is unconfirmed." : "Checking recent coverage…"}</p>}
  </details>;
}
