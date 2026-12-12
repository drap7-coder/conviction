import Link from 'next/link';
import type { Brief } from './briefing';
import { signed } from './briefing';
import s from './Producer.module.css';
export function GreenlightMeter({ brief:b }: { brief: Brief }) {
 const rate=b.signals['^TNX'];
 const qqq=b.signals.QQQ.move;
 const spy=b.signals.SPY.move;
 const oil=b.signals.USO.move;
 const items=[
  ['Borrowing & cash',rate.value === null ? 'Rates remain the number to watch.' : `The 10-year yield is ${rate.value.toFixed(2)}%.`,'Higher Treasury yields can keep mortgage and auto-loan rates elevated, while also supporting better returns on savings accounts and money-market funds.'],
  ['Your portfolio',qqq === null || spy === null ? 'Growth and broad-market performance are mixed.' : `QQQ ${signed(qqq)} versus SPY ${signed(spy)}.`,b.spread !== null && b.spread < 0 ? `Growth stocks lagged as investors favored safer assets; gold moved ${signed(b.signals.GLD.move)}.` : 'Compare your technology exposure with the rest of your portfolio instead of treating the whole market as one trade.'],
  ['Cost of living',oil === null ? 'Oil is the inflation signal to watch.' : `The oil proxy moved ${signed(oil)}.` ,oil !== null && oil < 0 ? 'Lower oil prices can ease pressure on gasoline, shipping and airline costs if the move lasts.' : 'Higher oil can work its way into gasoline, shipping and household budgets if the move lasts.'],
 ];
 const bullTake = rate.value !== null && rate.value >= 4.5
  ? 'Cash is earning something again, but expensive borrowing still raises the bar for stocks and big purchases.'
  : b.spread !== null && b.spread < 0
    ? 'Protection is winning this round. Check whether your portfolio depends too heavily on growth stocks bouncing back.'
    : 'No single signal is in charge. Keep the portfolio balanced and let the next rate move provide confirmation.';
 return <section className={s.section} aria-labelledby="meaning-heading"><div className={s.sectionHead}><p className={s.kicker}>02 / What It Means for You</p><h2 id="meaning-heading">Three ways the market can reach your money</h2></div><div className={s.meaningGrid}>{items.map(([label,title,copy])=><article key={label}><h3>{label}</h3><h4>{title}</h4><p>{copy}</p></article>)}</div><aside className={s.bullTake}><span className={s.pixelBull} aria-hidden="true">B</span><p><strong>Bull&apos;s Take</strong>{bullTake}</p></aside><Link className={s.portfolioCta} href="/portfolio">Check my portfolio&apos;s rate risk</Link></section>;
}
