import Link from 'next/link';
import type { Brief } from './briefing';
import { signed, stamp } from './briefing';
import s from './Producer.module.css';
export function ColdOpen({ brief }: { brief: Brief }) {
  const rate = brief.signals['^TNX'];
  return <><header className={s.commercialHero}>
    <p className={s.heroEyebrow}>Market intelligence for real decisions</p>
    <h1>Know what changed. Understand what matters. Decide what to do next.</h1>
    <p className={s.heroDek}>IQBulls turns markets, rates and financial news into a short daily brief you can actually use—without the Wall Street vocabulary lesson.</p>
    <div className={s.heroActions}>
      <Link className={s.primaryAction} href="/portfolio">Build my personal brief</Link>
      <Link className={s.secondaryAction} href="/pulse">See the live market pulse</Link>
    </div>
    <p className={s.heroNote}>Free to start · No credit card required · Sourced market data</p>
  </header><section className={s.liveBrief} aria-labelledby="daily-brief-heading"><div className={s.dateline}><span>Daily Market Brief · Plain English · ET</span><time>{brief.date}</time></div><p className={s.kicker}>01 / What matters today</p><h2 id="daily-brief-heading" className={s.headline}>{brief.headline}</h2><div className={s.thesis}><h3>What it means</h3><p>{brief.thesis.join(' ')}</p></div><div className={s.strip}>{[
    { title:'Borrowing backdrop', value:rate.value === null ? 'Unavailable' : `${rate.value.toFixed(2)}%`, detail:'10-year Treasury yield · a reference, not your loan rate', signal:rate },
    { title:'Stock-market direction', value:`SPY ${signed(brief.signals.SPY.move)} / QQQ ${signed(brief.signals.QQQ.move)}`, detail:'Broad stocks / growth stocks · not audience demand', signal:brief.signals.SPY },
    { title:'Oil-cost signal', value:`USO ${signed(brief.signals.USO.move)}`, detail:'Oil fund used as a cost signal · not the spot oil price', signal:brief.signals.USO },
  ].map(item => <article key={item.title}><h3>{item.title}</h3><strong className={s.number}>{item.value}</strong><p>{item.detail}</p><small>{item.title === 'Stock-market direction' ? 'SPY · ' : ''}{item.signal.usable ? 'Current snapshot' : 'Delayed / unavailable'} · {stamp(item.signal.asOf)}{item.title === 'Stock-market direction' ? ` · QQQ · ${brief.signals.QQQ.usable ? 'Current snapshot' : 'Delayed / unavailable'} · ${stamp(brief.signals.QQQ.asOf)}` : ''}</small></article>)}</div></section></>;
}
