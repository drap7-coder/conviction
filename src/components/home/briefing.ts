import type { StockQuote } from '@/lib/market/quotes';
import { normalizeTenYear } from '@/lib/market/pulse-gauges';
import type { MarketNarrativeHeadline } from '@/lib/market/market-narratives';
export const SYMBOLS = ['SPY', 'QQQ', 'GLD', '^TNX', 'USO'];
export type Signal = { ticker: string; value: number | null; move: number | null; asOf: string | null; usable: boolean };
export type HomeStory = MarketNarrativeHeadline & { id: string; topic: string; context: string; trigger: string };
export type Brief = { signals: Record<string, Signal>; spread: number | null; divergence: boolean; headline: string; summary: string; heroThemeId: string; stories: HomeStory[]; date: string; snapshotLabel: string };
export const signed = (n: number | null) => n === null ? 'Unavailable' : `${n > 0 ? '+' : ''}${n.toFixed(2)}%`;
export const stamp = (iso: string | null) => iso ? new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }) + ' ET' : 'Quote time unavailable';
export function buildBrief(quotes: StockQuote[], stories: HomeStory[] | null, now: Date): Brief {
  const signals = Object.fromEntries(SYMBOLS.map(ticker => {
    const q = quotes.find(q => q.ticker === ticker);
    const time = q?.asOf ? Date.parse(q.asOf) : NaN;
    const valid = (n: number | null | undefined): number | null => typeof n === 'number' && Number.isFinite(n) ? n : null;
    const value = ticker === '^TNX' ? normalizeTenYear(valid(q?.price), null).last : valid(q?.price);
    // Use regular-session changes consistently, never mix premarket and regular moves.
    const usable = value !== null && value > 0 && Number.isFinite(time) && now.getTime() - time >= -60000 && now.getTime() - time <= 4 * 24 * 60 * 60000;
    return [ticker, { ticker, value, move: valid(q?.changePercent), asOf: Number.isFinite(time) ? q!.asOf : null, usable }];
  })) as Record<string, Signal>;
  const [spy, qqq, gold, oil, rate] = ['SPY','QQQ','GLD','USO','^TNX'].map(t => signals[t]);
  const comparable = (a: Signal, b: Signal) => a.usable && b.usable && a.move !== null && b.move !== null && Math.abs(Date.parse(a.asOf!) - Date.parse(b.asOf!)) <= 10 * 60000;
  const spread = comparable(qqq, gold) ? qqq.move! - gold.move! : null;
  const divergence = comparable(oil, spy) && oil.move! > 0 && spy.move! < 0;
  const latest = Object.values(signals).map(signal => signal.asOf ? Date.parse(signal.asOf) : NaN).filter(Number.isFinite).sort((a,b) => b-a)[0];
  const snapshotLabel = latest ? `${new Date(latest).toLocaleDateString('en-US', { weekday:'long', timeZone:'America/New_York' })} close · ${new Date(latest).toLocaleDateString('en-US', { month:'short', day:'numeric', timeZone:'America/New_York' })}` : 'Latest market close';
  const techLag = comparable(qqq, spy) && qqq.move! < spy.move! - .5;
  const headline = techLag ? 'Tech stocks pull back as investors turn more cautious.' : divergence ? 'Stocks slip while oil rises, keeping inflation concerns in focus.' : spy.usable && spy.move !== null && spy.move <= -1 ? 'Stocks retreat as investors lean toward safety.' : spy.usable && spy.move !== null && spy.move >= 1 ? 'Stocks advance as investors lean back into risk.' : 'Markets pause as investors weigh rates, growth and inflation.';
  const heroThemeId = techLag ? 'ai-compute' : divergence ? 'energy-oil' : 'rates-fed';
  const summary = techLag ? `Growth stocks lagged the broader market, while gold offered a steadier place to hide. The next question is whether high interest rates keep pressuring expensive technology shares.` : divergence ? 'Stocks and oil moved in opposite directions. That can raise concerns about inflation while financial conditions are already tight.' : spread !== null && spread < 0 ? 'Gold outpaced growth stocks, a sign that investors were favoring protection over risk.' : 'The major signals are mixed, so the next move in interest rates may matter more than any single headline.';
  return { signals, spread, divergence, stories: stories ?? [], date: now.toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric', timeZone:'America/New_York' }), snapshotLabel, headline, summary, heroThemeId };
}
