import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("Ask IQBulls", () => {
  it("places a page-aware command bar in the shared application frame", () => {
    const frame = read("src/components/AppFrame.tsx");
    const component = read("src/components/AskIQBulls.tsx");
    expect(frame).toContain("<AskIQBulls key={pathname} />");
    expect(component).toContain("Ask about ${pageLabel(pathname)}");
    expect(component).toContain('role="dialog"');
    expect(component).toContain('aria-live="polite"');
  });

  it("grounds answers with current quotes, timestamps and source links", () => {
    const route = read("src/app/api/ask/route.ts");
    expect(route).toContain("fetchStockQuotes(tickers)");
    expect(route).toContain("getLivePrice(quote)");
    expect(route).toContain("asOf");
    expect(route).toContain("Pulse market dashboard");
    expect(read("src/components/AskIQBulls.tsx")).toContain("Educational market context");
  });

  it("uses the AI Gateway model with a quote-grounded fallback", () => {
    const route = read("src/app/api/ask/route.ts");
    expect(route).toContain('model: "openai/gpt-6.2-sol-fast"');
    expect(route).toContain("AI_GATEWAY_API_KEY");
    expect(route).toContain("fallbackAnswer(question, quotes)");
    expect(route).toContain("The quote-grounded fallback keeps the feature useful");
  });
});
