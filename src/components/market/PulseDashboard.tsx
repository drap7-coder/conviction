"use client";

import { PulseMarketBoard } from "@/components/market/PulseMarketBoard";

/**
 * Pulse workspace — Markets / Movers / Crypto / Intl.
 * Finance (/finance) carries the market briefing; Portfolio owns personal names.
 */
export function PulseDashboard() {
  return (
    <div className="pulse-dashboard">
      <PulseMarketBoard />
    </div>
  );
}
