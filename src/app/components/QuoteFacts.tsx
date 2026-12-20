import { fmtMarketCap } from "@/lib/display/format";
import type { SectorProfile } from "@/lib/market/sector-profile";

const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });
type Fact = [string, string, string];

export function QuoteFacts({ ticker, profile, marketCap, assetLabel }: {
  ticker: string; profile: SectorProfile | null; marketCap: number | null; assetLabel: string;
}) {
  const fund = profile?.quoteType === "ETF" || assetLabel.endsWith("ETF");
  const crypto = assetLabel === "Cryptocurrency" || profile?.quoteType === "CRYPTOCURRENCY";
  const company = !fund && !crypto && profile?.quoteType === "EQUITY";
  const facts: Fact[] = [];
  const value = fund ? profile?.totalAssets : marketCap;
  if (value != null && value > 0) facts.push([fund ? "Fund assets" : "Market value", fmtMarketCap(value),
    fund ? "Total assets in the fund" : crypto ? "Value of circulating supply" : "Value of outstanding shares"]);
  if (company) {
    const { revenueGrowth, profitMargin, trailingPE } = profile;
    if (revenueGrowth != null) facts.push(["Revenue growth", percent.format(revenueGrowth), "Latest quarter vs. a year earlier"]);
    if (profitMargin != null) facts.push(["Net margin", percent.format(profitMargin),
      `$${Math.abs(profitMargin * 100).toFixed(2)} ${profitMargin < 0 ? "lost" : "earned"} per $100 of sales`]);
    if (trailingPE != null && trailingPE > 0) facts.push(["Trailing P/E", trailingPE.toFixed(1)+"×", "Price relative to a year of earnings"]);
  }
  if (!crypto && profile?.dividendYield != null) {
    facts.push([fund ? "Fund yield" : "Dividend yield", profile.dividendYield.toFixed(2)+"%", "Reported yield"]);
  }
  if (!facts.length) return null;
  return <section className="quote-facts" aria-label="Key figures">
    <h2>{fund ? "Fund snapshot" : crypto ? "Crypto snapshot" : "The business"}</h2>
    <dl>{facts.map(([label,number,hint])=><div key={label}>
      <dt>{label}</dt><dd>{number}</dd><dd>{hint}</dd>
    </div>)}</dl>
    <a href={`https://finance.yahoo.com/quote/${encodeURIComponent(ticker)}/`} target="_blank" rel="noopener noreferrer">Yahoo Finance ↗</a>
  </section>;
}
