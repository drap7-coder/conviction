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
      <header className="pulse-dashboard-intro">
        <h1><span className="sr-only">Market Dashboard: </span>Pulse</h1>
        <p>Indexes · Rates · Sectors · Commodities</p>
      </header>
      <PulseDashboard />
      <PulseAbout />
    </main>
  );
}
