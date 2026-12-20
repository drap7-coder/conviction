import { getLivePrice, quoteTime } from "@/lib/market/live-quote";
import type { StockQuote } from '@/lib/market/quotes';
import { normalizeTenYear } from '@/lib/market/pulse-gauges';
import type { MarketNarrativeHeadline } from '@/lib/market/market-narratives';
export const SYMBOLS = ['SPY', 'QQQ', 'GLD', '^TNX', 'USO'];
export type Signal = { session?: string; ticker: string; value: number | null; move: number | null; asOf: string | null; usable: boolean };
export type HomeStory = MarketNarrativeHeadline & { id: string; topic: string; context: string; trigger: string };
export type Brief = { signals: Record<string, Signal>; spread: number | null; divergence: boolean; headline: string; summary: string; heroThemeId: string; stories: HomeStory[]; date: string; snapshotLabel: string };
export function featuredReport(brief: Brief) {
  const reports = brief.stories.filter(story => story.url && story.imageUrl && Number.isFinite(Date.parse(story.date)));
  return reports.find(story => story.id === brief.heroThemeId) ?? reports[0];
}
export const signed = (n: number | null) => n === null ? 'Unavailable' : `${n > 0 ? '+' : ''}${n.toFixed(2)}%`;
export const stamp = (iso: string | null) => iso ? new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' }) + ' ET' : 'Quote time unavailable';
export function buildBrief(quotes: StockQuote[], stories: HomeStory[] | null, now: Date): Brief {
  const signals = Object.fromEntries(SYMBOLS.map(ticker => {
    const q = quotes.find(q => q.ticker === ticker);
    const live = q && getLivePrice(q,now);
    const asOf = live && q ? quoteTime(q,live) : null;
    const time = asOf ? Date.parse(asOf) : NaN;
    const valid = (n: number | null | undefined): number | null => typeof n === 'number' && Number.isFinite(n) ? n : null;
    const value = ticker === '^TNX' ? normalizeTenYear(valid(q?.price), null).last : valid(live?.price);

    const usable = value !== null && value > 0 && Number.isFinite(time) && now.getTime() - time >= -60000 && now.getTime() - time <= 4 * 24 * 60 * 60000;
    return [ticker, { ticker, value, session:live?.label ?? "Regular", move: valid(live?.changePercent), asOf: Number.isFinite(time) ? asOf : null, usable }];
  })) as Record<string, Signal>;
  const [spy, qqq, gold, oil, rate] = ['SPY','QQQ','GLD','USO','^TNX'].map(t => signals[t]);
  const comparable = (a: Signal, b: Signal) => a.usable && b.usable && a.session===b.session && a.move !== null && b.move !== null && Math.abs(Date.parse(a.asOf!) - Date.parse(b.asOf!)) <= 10 * 60000;
  const spread = comparable(qqq, gold) ? qqq.move! - gold.move! : null;
  const divergence = comparable(oil, spy) && oil.move! > 0 && spy.move! < 0;
  const latest = Object.values(signals).map(signal => signal.asOf ? Date.parse(signal.asOf) : NaN).filter(Number.isFinite).sort((a,b) => b-a)[0];
  const snapshotLabel = latest ? `${new Date(latest).toLocaleDateString('en-US', { weekday:'long', timeZone:'America/New_York' })} close · ${new Date(latest).toLocaleDateString('en-US', { month:'short', day:'numeric', timeZone:'America/New_York' })}` : 'Latest market close';
  const ready = spy.usable && spy.move !== null;
  const headline = !ready ? 'Waiting for the latest S&P 500 quote.'
    : divergence ? 'Stocks fell as oil rose.'
    : Math.abs(spy.move!) < 0.1 ? 'The S&P 500 barely moved.'
    : spy.move! > 0 ? 'The S&P 500 gained ground.' : 'The S&P 500 lost ground.';
  const gap = comparable(qqq, spy) ? qqq.move! - spy.move! : null;
  const heroThemeId = divergence ? 'energy-oil' : gap !== null ? 'ai-compute' : 'market';
  const summary = !ready ? 'Check individual quotes below for their latest update times.'
    : divergence ? 'Watch fuel costs in the next earnings reports from airlines and delivery companies.'
    : gap === null ? 'Select a market below to see its price history and last update.'
    : Math.abs(gap) < 0.1 ? 'The Nasdaq 100 and S&P 500 funds moved almost in step.'
    : `The tech-heavy Nasdaq 100 fund ${gap > 0 ? 'outperformed' : 'trailed'} the S&P 500 fund by ${Math.abs(gap).toFixed(2)} percentage points.`;
  return { signals, spread, divergence, stories: stories ?? [], date: now.toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric', timeZone:'America/New_York' }), snapshotLabel, headline, summary, heroThemeId };
}
