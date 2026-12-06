import type { StockQuote } from "@/lib/market/quotes";

function money(value: number | null) {
  return value == null
    ? "unavailable"
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 2,
      }).format(value);
}
export function CompanySeoSnapshot({
  ticker,
  name,
  sector,
  quote,
  isMarketInstrument = false,
}: {
  ticker: string;
  name: string;
  sector: string | null;
  quote: StockQuote | null;
  isMarketInstrument?: boolean;
}) {
  return (
    <section
      className="company-seo-snapshot"
      aria-labelledby="company-snapshot-title"
    >
      <h2 id="company-snapshot-title">Understanding {ticker}</h2>
      <p>
        The price and session timestamp above are the canonical quote for this page.
        {isMarketInstrument
          ? ` ${name} is a market instrument, so fund and macroeconomic developments matter more than company filings.`
          : ` ${name} is a public company, so earnings, guidance and company-specific developments can affect the price.`}
      </p>
      <h2>Key Market Metrics</h2>
      <p>
        {quote?.fiftyTwoWeekLow != null && quote.fiftyTwoWeekHigh != null
          ? `${ticker} has traded between ${money(quote.fiftyTwoWeekLow)} and ${money(quote.fiftyTwoWeekHigh)} over the latest 52-week period.`
          : "The 52-week range is currently unavailable."}{" "}
        {sector
          ? `${name} is grouped with ${sector} for related-market context.`
          : ""}
      </p>
      <h2>About {ticker}</h2>
      <p>
        Use this page to follow {name} price movement, chart history, recent
        {isMarketInstrument ? " fund and market news" : " company evidence"}, and related investments. IQBulls provides market context for
        research and education, not investment advice.
      </p>
    </section>
  );
}
