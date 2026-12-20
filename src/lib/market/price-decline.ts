/** Largest decline from an earlier peak, using only the samples shown on the chart. */
export function largestDecline(prices: readonly number[]) {
  if (prices.length < 2 || prices.some(p => !Number.isFinite(p) || p <= 0)) return null;
  let peak = 0;
  let worst = { start: 0, end: 0, percent: 0 };
  for (let i = 1; i < prices.length; i++) {
    if (prices[i] >= prices[peak]) peak = i;
    const percent = 100 * (prices[peak] - prices[i]) / prices[peak];
    if (percent > worst.percent) worst = { start: peak, end: i, percent };
  }
  return worst;
}
