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
          <span>IQBulls Pulse · Market Edition</span>
          <span>Live cross-asset tape</span>
        </div>
        <p className="producer-page-kicker">The daily market picture</p>
        <h1>
          <span className="sr-only">Market Dashboard: </span>
          The market, in one frame.
        </h1>
        <div className="producer-page-thesis">
          <h2>Today&apos;s read</h2>
          <p>
            Follow risk appetite, financing pressure, physical inputs and the
            names absorbing the day&apos;s attention—without losing the wider
            story.
          </p>
        </div>
      </header>
      <PulseDashboard />
      <PulseAbout />
    </main>
  );
}
