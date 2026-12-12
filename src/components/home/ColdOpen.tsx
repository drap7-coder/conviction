import Link from 'next/link';
import type { Brief } from './briefing';
import { signed } from './briefing';
import { HomeLeadMedia } from './HomeLeadMedia';
import { HomeBullFallback } from './HomeBullFallback';
import s from './Producer.module.css';
export function ColdOpen({ brief }: { brief: Brief }) {
  const rate = brief.signals['^TNX'];
  const stance = brief.spread !== null && brief.spread < 0
    ? 'Watching from the sideline—safety is beating growth.'
    : brief.divergence
      ? 'Head up—oil and stocks are telling different stories.'
      : 'Hooves planted—waiting for rates to reveal the next move.';
  const metrics = [
    { title:'S&P 500', value:signed(brief.signals.SPY.move), move:brief.signals.SPY.move, detail:'SPY · broad U.S. stocks' },
    { title:'10-Year Treasury', value:rate.value === null ? '—' : `${rate.value.toFixed(2)}%`, move:null, detail:'Reference yield for borrowing conditions' },
    { title:'Crude oil', value:signed(brief.signals.USO.move), move:brief.signals.USO.move, detail:'USO · oil-price proxy' },
  ];
  const leadVisual = brief.stories.find(story => story.id === brief.heroThemeId && story.imageUrl);
  return <section className={s.bigPicture} aria-labelledby="big-picture-heading">
    <div className={s.dateline}><span>IQBulls · The 60-Second Market Brief</span><time>{brief.date}</time></div>
    <p className={s.kicker}>01 / The Big Picture</p>
    <div className={s.leadGrid}>
      <div className={s.leadCopy}>
        <h1 id="big-picture-heading" className={s.headline}>{brief.headline}</h1>
        <p className={s.lede}>{brief.summary}</p>
        <p className={s.bullStance}><span aria-hidden="true" /><strong>Bull stance</strong><span className={s.bullStanceCopy}>{stance}</span></p>
      </div>
      {leadVisual ? <HomeLeadMedia story={leadVisual} /> : <HomeBullFallback themeId={brief.heroThemeId} />}
    </div>
    <div className={s.strip}>{metrics.map(item => <article key={item.title}><h2>{item.title}</h2><strong className={`${s.number} ${item.move !== null && item.move > 0 ? s.metricUp : item.move !== null && item.move < 0 ? s.metricDown : ''}`}>{item.move !== null ? <span aria-hidden="true">{item.move > 0 ? '▲' : item.move < 0 ? '▼' : '■'}</span> : null}{item.value}</strong><p>{item.detail}</p></article>)}</div>
    <div className={s.freshness}><span>{brief.snapshotLabel} · Market ETFs are used as simple proxies.</span><Link href="/pulse">Explore the live dashboard</Link></div>
  </section>;
}
