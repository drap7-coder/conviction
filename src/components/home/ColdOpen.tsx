import { Daily } from './Daily';
import Link from 'next/link';
import { featuredReport, stamp, type Brief } from './briefing';
import { MarketScout } from './MarketScout';
import type { StockHistoryPoint } from '@/lib/market/quotes';
import { HomeLeadMedia } from './HomeLeadMedia';
import { HomeBullFallback } from './HomeBullFallback';
import s from './Producer.module.css';
export function ColdOpen({ brief, history }: { brief: Brief; history: Record<string, StockHistoryPoint[]> }) {
  const leadVisual = featuredReport(brief);
  return <section className={s.bigPicture} aria-labelledby="big-picture-heading">
    <div className={s.dateline}><span>IQBulls Daily</span><time>{brief.signals.SPY.usable ? `SPY · ${stamp(brief.signals.SPY.asOf)}` : brief.date}</time></div>
    <div className={s.leadGrid}>
      <div className={s.leadCopy}>
        <h1 id="big-picture-heading" className={s.headline}>{brief.headline}</h1>
        <p className={s.lede}>{brief.summary}</p>
      </div>
      {leadVisual ? <HomeLeadMedia story={leadVisual} /> : <HomeBullFallback themeId={brief.heroThemeId} />}
    </div>
    <Daily />
    <MarketScout signals={brief.signals} history={history} />
    <div className={s.freshness}><span>ETF proxies · Quotes may be delayed</span><Link href="/pulse">All markets →</Link></div>
  </section>;
}
