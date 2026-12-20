import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

function read(path: string) {
  return readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
}

describe("watchlist + news surface slicers", () => {
  it("shares Portfolio-style slicer chrome with leader/laggard accents", () => {
    const css = read("src/app/globals.css");
    const slicer = read("src/components/SurfaceSlicer.tsx");

    expect(slicer).toContain("surface-slicer-track");
    expect(slicer).toContain("surface-slicer-pill");
    expect(css).toContain(".surface-slicer");
    expect(css).toContain("overflow-x: auto");
    expect(css).toContain("-webkit-overflow-scrolling: touch");
    expect(css).toMatch(/\.surface-slicer\s*\{[^}]*border-radius:\s*14px/s);
    expect(css).toMatch(/\.surface-slicer-pill\s*\{[^}]*border-radius:\s*10px/s);
    expect(css).toMatch(/\.surface-slicer-pill\.is-active\s*\{[^}]*var\(--accent\)/s);
    expect(css).toContain(".surface-slicer-pill.tone-up.is-active");
    expect(css).toContain(".surface-slicer-pill.tone-down.is-active");
    expect(css).toContain("var(--green)");
    expect(css).toContain("var(--red)");
  });

  it("wires Watchlist performance and News category bars to SurfaceSlicer", () => {
    const watchlist = read("src/components/Watchlist.tsx");
    const movers = read("src/components/market/MarketMoversBoard.tsx");
    const newsFeed = read("src/components/market/PulseNewsFeed.tsx");
    const newsPage = read("src/app/news/MarketReports.tsx");

    expect(watchlist).toContain("SurfaceSlicer");
    expect(watchlist).toContain("All Assets");
    expect(watchlist).toContain("Leaders");
    expect(watchlist).toContain("Laggards");
    expect(watchlist).toContain('columns={');
    expect(movers).toContain('columns?: "both" | "top" | "bottom"');
    expect(movers).toContain("showVolume");
    expect(movers).toContain("pulse-movers-stack");
    expect(movers).not.toContain("pulse-day-status");
    expect(movers).toContain("Highest volume");
    expect(newsFeed).not.toContain("SurfaceSlicer");
    expect(newsFeed).toContain("All topics");
    expect(newsFeed).not.toContain("Your Stocks");
    expect(newsFeed).toContain("pulse-news-theme-menu");
    expect(newsPage).toContain("PulseNewsFeed");
    expect(read("src/app/news/page.tsx")).toContain("news-page");
  });
});
