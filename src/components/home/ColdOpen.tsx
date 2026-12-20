import Link from 'next/link';
import type { StockHistoryPoint } from '@/lib/market/quotes';
import { Daily } from './Daily';
import { featuredReport, stamp, type Brief } from './briefing';
import { MarketScout } from './MarketScout';
import { Activity } from './Activity';
import { HomeLeadMedia } from './HomeLeadMedia';
import { HomeBullFallback } from './HomeBullFallback';
import s from './Producer.module.css';

export function ColdOpen({ brief, history }: { brief: Brief; history: Record<string, StockHistoryPoint[]> }) {
  const story = featuredReport(brief);
  return <>
    <header className={s.dateline}>
      <span>IQBulls Daily</span>
      <time>{brief.date}</time>
    </header>
    <div className={s.front}>
      <article className={s.lead}>
        <div className={s.kicker}>{story ? story.topic : 'Market briefing'}</div>
        {story ? <>
          <h1><a className="report-title" href={story.url!} target="_blank" rel="noopener noreferrer">{story.title}</a></h1>
          <p className={s.byline}>{story.publisher || 'Source report'} · {stamp(story.date)}</p>
          <HomeLeadMedia story={story} />
          <p className={s.deck}><b>Outlook</b> {story.trigger}</p>
        </> : <>
          <h1>{brief.headline}</h1>
          <HomeBullFallback themeId={brief.heroThemeId} />
        </>}
      </article>
      <aside className={s.desk} aria-label="Market snapshot">
        <div className={s.sectionHead}><h2>Markets</h2><Link href="/pulse">Open Pulse →</Link></div>
        <p className={s.summary}>{story && <strong>{brief.headline} </strong>}{brief.summary}</p>
        <MarketScout signals={brief.signals} history={history} />
      </aside>
    </div>
    <Activity />
    <Daily />
  </>;
}
