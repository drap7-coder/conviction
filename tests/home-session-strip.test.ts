import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const source = (file: string) => readFileSync(resolve(process.cwd(), file), "utf8");

describe("Home session strip", () => {
  it("replaces the generic Home ticker with three essential markets", () => {
    const frame = source("src/components/AppFrame.tsx");
    const tape = source("src/components/MarketTape.tsx");
    const strip = source("src/components/HomeSessionStrip.tsx");

    expect(frame).toContain("<HomeSessionStrip />");
    expect(tape).not.toContain('  "/",');
    expect(strip).toContain('const TICKERS = ["^GSPC", "USO", "BTC-USD"]');
    expect(strip).toContain('"^GSPC": "SPX"');
    expect(strip).toContain('USO: "OIL"');
    expect(strip).toContain('"BTC-USD": "BTC"');
    expect(strip).not.toContain("role=\"tab\"");
  });

  it("shows levels, changes, sessions, and timestamps", () => {
    const strip = source("src/components/HomeSessionStrip.tsx");

    expect(strip).toContain("getLivePrice");
    expect(strip).toContain("formatLevel");
    expect(strip).toContain("formatMove");
    expect(strip).toContain("Last · {formatTime(quote?.asOf)}");
    expect(strip).toContain('href="/pulse"');
  });

  it("uses a horizontally scrollable mobile deck", () => {
    const css = source("src/app/globals.css");
    expect(css).toContain(".home-session-cards");
    expect(css).toContain("overflow-x: auto");
    expect(css).toContain("font-variant-numeric: tabular-nums");
  });
});
