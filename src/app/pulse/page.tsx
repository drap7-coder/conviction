import "./pulse-readable.css";
import { PulseAbout } from "@/components/market/PulseAbout";
import { PulseDashboard } from "@/components/market/PulseDashboard";

/**
 * Pulse markets workspace — Indexes, Movers, Crypto, Intl.
 */
export default function PulsePage() {
  return (
    <main className="markets-page pulse-page pulse-approachable pulse-producer-page">
      <header className="pulse-dashboard-intro">
        <h1><span className="sr-only">Market Dashboard: </span>Markets</h1>
      </header>
      <PulseDashboard />
      <PulseAbout />
    </main>
  );
}
