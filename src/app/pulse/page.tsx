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
          <span>IQBulls Pulse · The Live Market Dashboard</span>
          <span>The numbers behind the brief</span>
        </div>
        <p className="producer-page-kicker">Indexes · Rates · Sectors · Commodities</p>
        <h1>
          <span className="sr-only">Market Dashboard: </span>
          Explore the market beneath the headline.
        </h1>
        <div className="producer-page-thesis">
          <h2>How to use this</h2>
          <p>
            Home gives you the takeaway. Pulse gives you the underlying prices,
            market breadth and cross-asset detail when you want to go deeper.
          </p>
        </div>
      </header>
      <PulseDashboard />
      <PulseAbout />
    </main>
  );
}
