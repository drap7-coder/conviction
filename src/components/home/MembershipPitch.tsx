import Link from 'next/link';
import s from './Producer.module.css';

export function MembershipPitch() {
  return <section className={s.membership} aria-labelledby="membership-heading">
    <div>
      <p className={s.heroEyebrow}>Your IQBulls brief</p>
      <h2 id="membership-heading">The public brief explains the market. Your account explains your exposure.</h2>
      <p className={s.membershipDek}>Start with a portfolio or watchlist. IQBulls organizes the day around what can affect your money, what needs attention and what can safely wait.</p>
      <div className={s.membershipActions}>
        <Link className={s.primaryAction} href="/portfolio">Build my brief</Link>
        <Link className={s.secondaryAction} href="/signin?callbackUrl=%2Fportfolio">Sign in</Link>
      </div>
      <p className={s.heroNote}>Free to start. Add holdings when you are ready.</p>
    </div>
    <ul className={s.memberBenefits}>
      <li><span>01</span><div><strong>Your risk, in plain English</strong><p>See concentration, sector exposure and sensitivity without reading a research report.</p></div></li>
      <li><span>02</span><div><strong>Your events, in one place</strong><p>Bring earnings, economic releases and sourced headlines into one daily view.</p></div></li>
      <li><span>03</span><div><strong>Your next question</strong><p>Leave with a concrete check to make—not another pile of data to interpret.</p></div></li>
    </ul>
  </section>;
}
