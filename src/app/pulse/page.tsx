import "./pulse-readable.css";
import { PulseAbout } from "@/components/market/PulseAbout";
import { PulseDashboard } from "@/components/market/PulseDashboard";

/**
 * Pulse markets workspace — Indexes, Movers, Crypto, Intl.
 * The four-section overview lives on Home (`/`).
 */
export default function PulsePage() {
  return (
    <main className="markets-page pulse-page pulse-approachable pulse-producer-page">
      <header className="producer-page-hero">
        <div className="producer-page-dateline">
          <span>IQBulls Pulse · Markets</span>
          <span>Current prices and market direction</span>
        </div>
        <p className="producer-page-kicker">A plain-English market overview</p>
        <h1>
          <span className="sr-only">Market Dashboard: </span>
          See what markets are doing.
        </h1>
        <div className="producer-page-thesis">
          <h2>How to use this</h2>
          <p>
            Start with major stock indexes, borrowing costs and oil. Then use
            the tabs to inspect the biggest movers, cryptocurrencies or
            international markets.
          </p>
        </div>
      </header>
      <PulseDashboard />
      <PulseAbout />
    </main>
  );
}
