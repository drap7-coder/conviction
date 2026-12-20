import { expect, it } from 'vitest';
import { largestDecline } from '@/lib/market/price-decline';

it('requires a peak before the low and retains the worst decline after recovery', () => {
  expect(largestDecline([15,100,70,120,90,150])).toEqual({start:1,end:2,percent:30});
  expect(largestDecline([20,20,30])?.percent).toBe(0);
});
it('does not turn missing or invalid prices into a crash', () => {
  for (const prices of [[], [100], [100,NaN], [1,0], [Infinity,2]]) expect(largestDecline(prices)).toBeNull();
});

import { fmtMarketCap } from '@/lib/display/format';

it('formats trillion-dollar businesses without a four-digit billions figure', () => {
  expect(fmtMarketCap(4_912_000_000_000)).toBe('$4.91T');
});
