import type { StockQuote } from '@/lib/market/quotes';
import { normalizeTenYear } from '@/lib/market/pulse-gauges';
import type { MarketNarrativeHeadline } from '@/lib/market/market-narratives';
export const SYMBOLS = ['SPY', 'QQQ', 'GLD', '^TNX', 'USO'];
export type Signal = { ticker: string; value: number | null; move: number | null; asOf: string | null; usable: boolean };
export type HomeStory = MarketNarrativeHeadline & { id: string; topic: string; context: string };
export type Brief = { signals: Record<string, Signal>; spread: number | null; divergence: boolean; headline: string; thesis: string[]; stories: HomeStory[]; date: string };
export const signed = (n: number | null) => n === null ? 'Unavailable' : `${n > 0 ? '+' : ''}${n.toFixed(2)}%`;
export const stamp = (iso: string | null) => iso ? new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }) + ' ET' : 'Quote time unavailable';
export function buildBrief(quotes: StockQuote[], stories: HomeStory[] | null, now: Date): Brief {
  const signals = Object.fromEntries(SYMBOLS.map(ticker => {
    const q = quotes.find(q => q.ticker === ticker);
    const time = q?.asOf ? Date.parse(q.asOf) : NaN;
    const valid = (n: number | null | undefined): number | null => typeof n === 'number' && Number.isFinite(n) ? n : null;
    const value = ticker === '^TNX' ? normalizeTenYear(valid(q?.price), null).last : valid(q?.price);
    // Use regular-session changes consistently, never mix premarket and regular moves.
    const usable = value !== null && value > 0 && Number.isFinite(time) && now.getTime() - time >= -60000 && now.getTime() - time <= 20 * 60000;
    return [ticker, { ticker, value, move: valid(q?.changePercent), asOf: Number.isFinite(time) ? q!.asOf : null, usable }];
  })) as Record<string, Signal>;
  const [spy, qqq, gold, oil, rate] = ['SPY','QQQ','GLD','USO','^TNX'].map(t => signals[t]);
  const comparable = (a: Signal, b: Signal) => a.usable && b.usable && a.move !== null && b.move !== null && Math.abs(Date.parse(a.asOf!) - Date.parse(b.asOf!)) <= 10 * 60000;
  const spread = comparable(qqq, gold) ? qqq.move! - gold.move! : null;
  const divergence = comparable(oil, spy) && oil.move! > 0 && spy.move! < 0;
  return { signals, spread, divergence, stories: stories ?? [], date: now.toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric', timeZone:'America/New_York' }),
    headline: divergence ? 'Oil is rising while stocks fall. Review costs and financing separately.' : spread !== null ? spread === 0 ? 'Growth stocks and gold are moving together. There is no clear risk signal.' : spread > 0 ? 'Growth stocks lead gold. Markets are leaning toward risk today.' : 'Gold leads growth stocks. Markets are leaning toward safety today.' : 'Rates, stocks and oil: the three signals to check today.',
    thesis: [rate.usable ? `The 10-year Treasury yield is ${rate.value!.toFixed(2)}%. It is a broad reference for borrowing conditions—not the interest rate a lender will offer you.` : 'The interest-rate snapshot is delayed or unavailable. Get current lender terms before changing a financing plan.', spread !== null ? `QQQ, a fund tracking large growth and technology companies, is ${Math.abs(spread).toFixed(2)} percentage points ${spread >= 0 ? 'ahead of' : 'behind'} GLD, a gold fund. This suggests whether markets favor risk or safety today; it does not measure demand for a film or project.` : 'The growth-stock and gold quotes are not recent enough to compare. Do not infer whether investors favor risk or safety from this snapshot.', oil.usable && oil.move !== null ? `USO, a fund used here as an oil-price signal, is ${signed(oil.move)}. If that move persists, recheck travel and freight estimates. Test audience demand separately.` : 'The oil-price signal is delayed or unavailable. Keep a logistics contingency and test audience demand separately.'] };
}
