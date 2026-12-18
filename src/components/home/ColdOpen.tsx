import Link from 'next/link';
import type { Brief } from './briefing';
import { MarketScout } from './MarketScout';
import type { StockHistoryPoint } from '@/lib/market/quotes';
import { HomeLeadMedia } from './HomeLeadMedia';
import { HomeBullFallback } from './HomeBullFallback';
import s from './Producer.module.css';
export function ColdOpen({ brief, history }: { brief: Brief; history: Record<string, StockHistoryPoint[]> }) {
  const stance = brief.spread !== null && brief.spread < 0
    ? 'Watching from the sideline—safety is beating growth.'
    : brief.divergence
      ? 'Head up—oil and stocks are telling different stories.'
      : 'Compare broad stocks with tech before reading too much into one move.';
  const leadVisual = brief.stories.find(story => story.id === brief.heroThemeId && story.imageUrl);
  return <section className={s.bigPicture} aria-labelledby="big-picture-heading">
    <div className={s.dateline}><span>IQBulls / Market Brief</span><time>{brief.date}</time></div>
    <p className={s.kicker}>The big picture</p>
    <div className={s.leadGrid}>
      <div className={s.leadCopy}>
        <h1 id="big-picture-heading" className={s.headline}>{brief.headline}</h1>
        <p className={s.lede}>{brief.summary}</p>
        <p className={s.bullStance}><span aria-hidden="true" /><strong>Bull stance</strong><span className={s.bullStanceCopy}>{stance}</span></p>
      </div>
      {leadVisual ? <HomeLeadMedia story={leadVisual} /> : <HomeBullFallback themeId={brief.heroThemeId} />}
    </div>
    <MarketScout signals={brief.signals} history={history} />
    <div className={s.freshness}><span>ETF proxies · Quotes may be delayed</span><Link href="/pulse">All markets →</Link></div>
  </section>;
}
