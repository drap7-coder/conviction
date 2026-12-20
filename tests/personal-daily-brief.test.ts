import { describe, expect, it } from "vitest";
import { briefContext, briefNames, selectBriefStories, type BriefStory } from "../src/lib/watchlist/daily-brief";
import type { EvidenceEvent } from "../src/lib/evidence/types";

const now = Date.parse("2026-10-10T16:00:00Z");
function story(ticker: string, held = false, date = "2026-10-10T12:00:00Z", title = ticker): BriefStory {
  return { ticker, held, event: { title, date, sourceUrl: `https://example.com/report/${ticker}` } as EvidenceEvent };
}
describe("personal daily brief", () => {
  it("labels inferred context rather than presenting a price-move cause as fact", () => {
    expect(briefContext({ title: "AAPL earnings outlook", summary: "Revenue guidance" } as EvidenceEvent, "AAPL")).toContain("context inferred");
    expect(briefContext({ title: "AAPL update", summary: "" } as EvidenceEvent, "AAPL")).toContain("Confirm the details");
  });
  it("deduplicates holdings and watched names without inventing a guest list", () => {
    expect(briefNames(["aapl"], ["AAPL", "NVDA", "bad/name"])).toEqual([{ ticker: "AAPL", held: true }, { ticker: "NVDA", held: false }]);
    expect(briefNames([], [])).toEqual([]);
  });
  it("prioritizes holdings, then recency and caps at three", () => {
    expect(selectBriefStories([story("A"), story("B"), story("C"), story("D", true)], now).map(s => s.ticker)).toEqual(["D", "A", "B"]);
  });
  it("excludes stale, future, invalid and unsourced stories", () => {
    const unsafe = story("BAD"); unsafe.event.sourceUrl = "javascript:alert(1)";
    expect(selectBriefStories([story("OLD", false, "2026-10-01"), story("FUTURE", false, "2026-10-11"), story("INVALID", false, "bad"), unsafe], now)).toEqual([]);
  });
  it("deduplicates syndicated headlines", () => {
    expect(selectBriefStories([story("A", true, undefined, "Same story"), story("B", false, undefined, "Same story")], now)).toHaveLength(1);
  });
});

import { parseReading, remember, storyId } from "../src/lib/watchlist/reading";
describe("For You reading history", () => {
  it("keeps a bounded, unique list and tolerates invalid storage", () => {
    expect(parseReading("bad json")).toEqual({read:[],seen:[]});
    expect(remember(["a"],["a","b"])).toEqual(["a","b"]);
    expect(remember([],Array.from({length:125},(_,i)=>String(i)))).toHaveLength(100);
  });
  it("treats the same title across tickers as one story and consolidates duplicate links", () => {
    const a = story("A",false,undefined,"Shared title");
    const b = story("B",true,undefined,"Shared title");
    expect(storyId(a)).toBe(storyId(b));
    b.event.title = "New wording";
    b.event.sourceUrl = a.event.sourceUrl + "?utm_source=other";
    expect(selectBriefStories([a,b],now)).toEqual([b]);
    b.event.sourceUrl = a.event.sourceUrl + "?id=2";
    expect(selectBriefStories([a,b],now)).toEqual([b,a]);
  });
});
