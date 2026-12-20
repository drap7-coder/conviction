import Link from "next/link";

/**
 * Evergreen Pulse explanation — collapsible footer below the data boards.
 * Stays in the initial HTML for SEO without interrupting the scan line.
 */
export function PulseAbout() {
  return (
    <details className="pulse-about pulse-about--footer">
      <summary className="pulse-about-summary">
        <span className="pulse-about-summary-label">How to read Markets</span>
        <span className="pulse-about-summary-hint" aria-hidden="true">
          Sessions & data
        </span>
      </summary>
      <div className="pulse-about-panel">
        <h2 id="pulse-about-heading" className="sr-only">
          About IQBulls Pulse
        </h2>
        <div className="pulse-about-copy">
          <p><strong>Start with the name.</strong> Each card shows a company, fund or asset. The line chart gives you a quick view of its available price history.</p>
          <p><strong>Changes describe a session.</strong> A plus means higher; a minus means lower. Pre-market and after-hours changes compare with the regular close; regular-session changes compare with the previous close.</p>
          <p><strong>Two useful benchmarks.</strong> VIX reflects expected stock-market volatility, not a prediction of direction. The 10-year Treasury yield is a benchmark for borrowing costs, not an investment return.</p>
          <p><strong>Keep the timing in mind.</strong> Quotes may be delayed. Markets follows U.S. sessions; crypto trades around the clock, while country funds follow their own listing hours. ETF prices are not index levels or spot commodity prices.</p>
          <p>Read <Link href="/news">market news</Link> for context. Prices and rankings are informational only and do not constitute investment advice.</p>
        </div>
      </div>
    </details>
  );
}
