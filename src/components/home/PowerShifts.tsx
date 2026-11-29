import s from './Producer.module.css';
export function PowerShifts() { return <section className={s.section}><div className={s.sectionHead}><p className={s.kicker}>04 / Negotiating leverage</p><h2>Who has more bargaining power—and why</h2><span>Questions to investigate, not claims about specific companies</span></div><div className={s.grid3}>{[
 ['Deadlines','Who must act soon?','Look for refinancing dates, delivery obligations and expiring rights. Verify the deadline before assuming a seller must accept a lower price.'],
 ['Available cash','Who can wait and still close?','Cash-rich buyers may gain negotiating power when others face deadlines. Compare proof of funds, closing speed and retained rights—not only the headline price.'],
 ['Distribution advantage','Who can reach the audience?','Compare established distribution reach with direct audience access and possible AI workflow savings. Verify rights, consent and delivery quality before assuming production will cost less.'],
 ].map(([label,title,copy])=><article key={label}><h3>{label}</h3><h4>{title}</h4><p>{copy}</p></article>)}</div></section>; }
