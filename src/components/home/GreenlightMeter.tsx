import Link from 'next/link';
import type { Brief } from './briefing';
import s from './Producer.module.css';
export function GreenlightMeter({ brief:b }: { brief: Brief }) {
 const rate=b.signals['^TNX'];
 const oil=b.signals.USO.move;
 const items=[
  ['Borrowing & cash',rate.value !== null && rate.value >= 4.5 ? 'Borrow carefully; make idle cash work.' : 'Compare loan costs and savings yields.',rate.value !== null && rate.value >= 4.5 ? 'Expensive financing raises the cost of mortgages, cars and credit, while cash accounts may still offer useful income.' : 'A lower-rate environment can ease new borrowing costs, but it can also reduce what savings accounts and money-market funds pay.'],
  ['Your portfolio',b.spread !== null && b.spread < 0 ? 'Check whether growth stocks dominate your mix.' : 'Look beyond your biggest winners.','Review how much of your portfolio depends on the same technology and interest-rate story. Diversification matters more than reacting to one market day.'],
  ['Cost of living',oil === null ? 'Watch energy prices for confirmation.' : oil < 0 ? 'Relief needs to last before budgets feel it.' : 'Prepare for pressure if energy stays elevated.',oil !== null && oil < 0 ? 'Sustained lower energy prices can eventually help gasoline, shipping and airline costs; a one-day move rarely changes household bills.' : 'Persistent energy strength can filter into gasoline, delivery and travel costs, so focus on the trend rather than one session.'],
 ];
 const bullTake = rate.value !== null && rate.value >= 4.5
  ? 'Cash is earning something again, but expensive borrowing still raises the bar for stocks and big purchases.'
  : b.spread !== null && b.spread < 0
    ? 'Protection is winning this round. Check whether your portfolio depends too heavily on growth stocks bouncing back.'
    : 'No single signal is in charge. Keep the portfolio balanced and let the next rate move provide confirmation.';
 return <section className={s.section} aria-labelledby="meaning-heading"><div className={s.sectionHead}><p className={s.kicker}>02 / What It Means for You</p><h2 id="meaning-heading">Three ways the market can reach your money</h2></div><div className={s.meaningGrid}>{items.map(([label,title,copy])=><article key={label}><h3>{label}</h3><h4>{title}</h4><p>{copy}</p></article>)}</div><aside className={s.bullTake}><span className={s.pixelBull} aria-hidden="true">B</span><p><strong>Bull&apos;s Take</strong>{bullTake}</p></aside><Link className={s.portfolioCta} href="/portfolio">Check my portfolio&apos;s rate risk</Link></section>;
}
