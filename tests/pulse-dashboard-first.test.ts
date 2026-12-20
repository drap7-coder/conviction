import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const page = readFileSync("src/app/pulse/page.tsx", "utf8");

describe("Pulse dashboard-first opening", () => {
  it("keeps only a compact page identity before the live numbers", () => {
    expect(page).toContain('<span className="sr-only">Market Dashboard: </span>Markets');
    const board = readFileSync("src/components/market/PulseMarketBoard.tsx", "utf8");
    expect(readFileSync("src/components/MarketTape.tsx", "utf8")).not.toContain("MARKET_TAPE_PATHS");
    expect(board).not.toContain("Market overview");
    expect(board).toContain('data && view === "markets" ? (');
    expect(board).toContain('if (isMovers) return;');
    expect(board).not.toContain('view === "movers" && status');
    expect(page.indexOf("pulse-dashboard-intro")).toBeLessThan(page.indexOf("<PulseDashboard />"));
  });

  it("does not repeat the homepage editorial explanation", () => {
    expect(page).not.toContain("Explore the market beneath the headline");
    expect(page).not.toContain("How to use this");
    expect(page).not.toContain("Home gives you the takeaway");
  });
});
