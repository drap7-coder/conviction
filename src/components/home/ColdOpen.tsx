import type { Brief } from './briefing';
import { signed, stamp } from './briefing';
import s from './Producer.module.css';
export function ColdOpen({ brief }: { brief: Brief }) {
  const rate = brief.signals['^TNX'];
  return <header><div className={s.dateline}><span>Daily Market Brief · Plain English · ET</span><time>{brief.date}</time></div><p className={s.kicker}>01 / What matters today</p><h1 className={s.headline}>{brief.headline}</h1><div className={s.thesis}><h2>What it means</h2><p>{brief.thesis.join(' ')}</p></div><div className={s.strip}>{[
    { title:'Borrowing backdrop', value:rate.value === null ? 'Unavailable' : `${rate.value.toFixed(2)}%`, detail:'10-year Treasury yield · a reference, not your loan rate', signal:rate },
    { title:'Stock-market direction', value:`SPY ${signed(brief.signals.SPY.move)} / QQQ ${signed(brief.signals.QQQ.move)}`, detail:'Broad stocks / growth stocks · not audience demand', signal:brief.signals.SPY },
    { title:'Oil-cost signal', value:`USO ${signed(brief.signals.USO.move)}`, detail:'Oil fund used as a cost signal · not the spot oil price', signal:brief.signals.USO },
  ].map(item => <article key={item.title}><h3>{item.title}</h3><strong className={s.number}>{item.value}</strong><p>{item.detail}</p><small>{item.title === 'Stock-market direction' ? 'SPY · ' : ''}{item.signal.usable ? 'Current snapshot' : 'Delayed / unavailable'} · {stamp(item.signal.asOf)}{item.title === 'Stock-market direction' ? ` · QQQ · ${brief.signals.QQQ.usable ? 'Current snapshot' : 'Delayed / unavailable'} · ${stamp(brief.signals.QQQ.asOf)}` : ''}</small></article>)}</div></header>;
}
