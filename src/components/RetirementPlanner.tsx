"use client";

import { SavingsComparison } from './Scenarios';
import { useState } from 'react';
import { usePortfolioData } from '@/components/PortfolioData';
import { getLivePrice } from '@/lib/market/live-quote';
import { DEFAULT_RETIREMENT, INPUT_LIMITS, projectRetirement, retirementScenarios, validateRetirement, type RetirementInputs } from '@/lib/retirement/model';
import styles from './RetirementPlanner.module.css';

const money = (value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const labels: Record<keyof RetirementInputs, string> = {
  currentAge: 'Your age', retirementAge: 'Retire at age', endAge: 'Plan through age', savings: 'Retirement savings today ($)',
  monthlySavings: 'Monthly savings ($)', annualSpending: 'Yearly retirement spending ($)', socialSecurity: 'Social Security per year ($)',
  socialSecurityAge: 'Start Social Security at age', pension: 'Pension per year ($)', rentalIncome: 'Net rental income per year ($)',
  preReturn: 'Return before retirement (%)', postReturn: 'Return in retirement (%)', inflation: 'Inflation (%)', withdrawalRate: 'Initial withdrawal assumption (%)',
};
const initialFields = (suggested?: Partial<Pick<RetirementInputs, 'preReturn' | 'postReturn'>>) => Object.fromEntries(Object.entries({ ...DEFAULT_RETIREMENT, ...suggested }).map(([key, value]) => [key, String(value)])) as Record<keyof RetirementInputs, string>;

export function RetirementPlanner({ suggestedReturns }: { suggestedReturns?: Partial<Pick<RetirementInputs, 'preReturn' | 'postReturn'>> }) {
  const [fields, setFields] = useState(() => initialFields(suggestedReturns));
  const [exploreAge, setExploreAge] = useState<number | null>(null);
  const [imported, setImported] = useState(false);
  const [showAnnual, setShowAnnual] = useState(false);
  const { data, quotes, positions } = usePortfolioData();
  const input = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim() === '' ? NaN : Number(value)])) as unknown as RetirementInputs;
  const errors = validateRetirement(input);
  const scenarios = errors.length ? null : retirementScenarios(input);
  const base = scenarios?.[1];
  const isSampleBaseline = !imported && (Object.keys(DEFAULT_RETIREMENT) as (keyof RetirementInputs)[]).every(key => fields[key] === String(DEFAULT_RETIREMENT[key]));
  // Always use personal holdings, never the active sample/study book. Incomplete prices cannot seed a plan.
  const priced = positions.map(position => {
    const quote = quotes.find(item => item.ticker.toUpperCase() === position.ticker.toUpperCase());
    const price = quote ? getLivePrice(quote).price : null;
    return price != null && Number.isFinite(price) && price > 0 && Number.isFinite(position.shares) && position.shares > 0 ? price * position.shares : null;
  });
  const portfolioValue = !data.loading && !data.error && priced.length > 0 && priced.every(value => value !== null) ? (priced as number[]).reduce((sum, value) => sum + value, 0) : null;
  function update(key: keyof RetirementInputs, value: string) {
    setFields(previous => ({ ...previous, [key]: value }));
    if (key === 'savings') setImported(false);
  }
  function field(key: keyof RetirementInputs, slider = false) {
    const [min, max] = INPUT_LIMITS[key];
    return <div className={styles.field} key={key}>
      <label htmlFor={`retirement-${key}`}>{labels[key]}</label>
      <input id={`retirement-${key}`} type="number" inputMode="decimal" min={min} max={max} step={key.endsWith('Age') ? 1 : 'any'} value={fields[key]} onChange={event => update(key, event.target.value)} />
      {slider ? <input aria-label={`${labels[key]} slider`} type="range" min={key === 'retirementAge' ? Math.max(18, Number.isFinite(input.currentAge) ? input.currentAge : 18) : 0} max={key === 'retirementAge' ? 100 : Math.max(5000, Number.isFinite(input.monthlySavings) ? input.monthlySavings : 5000)} step={key === 'retirementAge' ? 1 : 50} value={Number.isFinite(input[key]) ? input[key] : min} onChange={event => update(key, event.target.value)} /> : null}
    </div>;
  }
  const maxBalance = scenarios ? Math.max(1, ...scenarios.flatMap(scenario => scenario.points.map(point => point.balance))) : 1;
  const x = (age: number) => 45 + (age - input.currentAge) / (input.endAge - input.currentAge) * 700;
  const y = (balance: number) => 210 - balance / maxBalance * 180;

  const selectedAge = base ? Math.max(input.currentAge, Math.min(input.endAge, exploreAge ?? input.retirementAge)) : 0;
  const selectedPoint = base?.points.find(point => point.age === selectedAge);
  const targetProgress = base && base.target > 0 ? base.projected / base.target * 100 : null;
  const retirementProgress = Number.isFinite(input.currentAge) && Number.isFinite(input.retirementAge) && Number.isFinite(input.endAge) && input.endAge > input.currentAge
    ? Math.max(0, Math.min(100, (input.retirementAge - input.currentAge) / (input.endAge - input.currentAge) * 100))
    : 50;
  const leverScenarios = base ? [
    {
      label: `Work to ${Math.min(input.endAge - 1, input.retirementAge + 3)}`,
      detail: 'Three more earning and saving years',
      scenario: projectRetirement({ ...input, retirementAge: Math.min(input.endAge - 1, input.retirementAge + 3) }),
    },
    {
      label: `Spend ${money(Math.max(0, input.annualSpending - 10000))}/yr`,
      detail: 'Trim planned retirement spending by $10,000',
      scenario: projectRetirement({ ...input, annualSpending: Math.max(0, input.annualSpending - 10000) }),
    },
    {
      label: input.socialSecurity > 0 ? 'Keep outside income' : 'Add $24,000/yr income',
      detail: input.socialSecurity > 0 ? `Includes ${money(input.socialSecurity)} from age ${input.socialSecurityAge}` : `Illustrative Social Security from age ${input.socialSecurityAge}`,
      scenario: projectRetirement({ ...input, socialSecurity: input.socialSecurity > 0 ? input.socialSecurity : 24000 }),
    },
  ] : [];
  const milestonePoints = base?.points.filter(point => showAnnual
    || point.age === input.currentAge
    || point.age === input.retirementAge
    || point.age === input.socialSecurityAge
    || point.age === input.endAge
    || (point.age - input.currentAge) % 5 === 0) ?? [];

  return <section className={styles.planner} aria-labelledby="retirement-title">
    <section className={styles.journeyStage} aria-label="Retirement journey overview">
      <div className={styles.stageGlow} aria-hidden="true" />
      <div className={styles.stageCopy}>
        <p className={styles.stageLabel}><span /> {isSampleBaseline ? 'Example plan' : 'Your assumptions'}</p>
        <h2 id="retirement-title">{base ? <>At age {input.retirementAge}<br /><em>{money(base.projected)}</em></> : "Check your plan"}</h2>
        <p>{base ? `Projected savings with ${money(input.monthlySavings)} a month and a ${input.preReturn}% annual return before retirement.` : "Review the inputs below to see a projection."}</p>
        <nav className={styles.jumpLinks} aria-label="Planning sections"><a href="#retirement-start">Start your plan <span aria-hidden="true">↓</span></a></nav>
        <p className={styles.stagePrivacy}>Illustrative only · Today&apos;s dollars · Nothing is saved</p>
      </div>
      <div className={styles.futureOrb} aria-hidden="true">
        <div className={styles.orbitOne} /><div className={styles.orbitTwo} />
        <div className={styles.orbCore}><span>Savings target</span><strong>{base ? money(base.target) : '—'}</strong><small>in today&apos;s dollars</small></div>
      </div>
      <div className={styles.missionStrip}>
        <div><span>Now</span><strong>{Number.isFinite(input.currentAge) ? input.currentAge : '—'}</strong><small>Build</small></div>
        <div className={styles.timelineTrack} aria-label={`${Math.round(retirementProgress)}% of the modeled timeline until retirement`}><i style={{ width: `${retirementProgress}%` }} /><b style={{ left: `${retirementProgress}%` }} /></div>
        <div><span>Retire</span><strong>{Number.isFinite(input.retirementAge) ? input.retirementAge : '—'}</strong><small>Unlock</small></div>
        <div><span>Horizon</span><strong>{Number.isFinite(input.endAge) ? input.endAge : '—'}</strong><small>Explore</small></div>
      </div>
    </section>
    <div className={styles.layout}>
      <div className={styles.controls}>
        <section className={styles.card} aria-labelledby="retirement-start"><p className={styles.stepLabel}>Step 1</p><h3 id="retirement-start">Set the basics</h3>{isSampleBaseline ? <p className={styles.sampleBaseline}><strong>Sample baseline</strong><span>Starting from $0 at age 35. Replace these figures with yours—the result below is an example, not a verdict.</span></p> : null}<p className={styles.note}>Use rough numbers now. You can refine them anytime.</p><div className={styles.fields}>{field('currentAge')}{field('endAge')}{field('retirementAge', true)}{field('savings')}{field('monthlySavings', true)}{field('annualSpending')}</div>
          <button className={styles.holdingsButton} type="button" disabled={portfolioValue === null || portfolioValue > INPUT_LIMITS.savings[1]} onClick={() => { update('savings', String(Math.round(portfolioValue!))); setImported(true); }}>Use my tracked holdings{portfolioValue !== null ? ` · ${money(portfolioValue)}` : ''}</button>
          <p className={styles.note} role="status">{imported ? 'Copied your current quoted holdings value. Add other retirement savings manually; this figure will not auto-update.' : portfolioValue === null ? 'Add holdings and load all their prices to use this shortcut. You can always enter savings yourself.' : 'Optional snapshot of tracked holdings, not your total net worth. Quotes may be delayed.'}</p>
        </section>
        <details className={styles.card}><summary>Add retirement income</summary><p className={styles.note}>Optional: Social Security, pension, or net rent. Zero means none assumed.</p><div className={styles.fields}>{field('socialSecurity')}{field('socialSecurityAge')}{field('pension')}{field('rentalIncome')}</div><a href="https://www.ssa.gov/benefits/retirement/planner/AnypiaApplet.html" target="_blank" rel="noopener noreferrer">Get a Social Security estimate ↗</a></details>
        <details className={styles.card}><summary>Fine-tune assumptions</summary><p className={styles.note}>Optional: adjust returns, inflation, and the initial withdrawal assumption.</p><div className={styles.fields}>{field('preReturn')}{field('postReturn')}{field('inflation')}{field('withdrawalRate')}</div></details>
      </div>
      <div id="retirement-projection" className={styles.results}>
        {errors.length ? <div className={styles.card} role="alert"><h3>Let’s check those inputs</h3><ul>{errors.map(error => <li key={error}>{Object.entries(labels).reduce((message, [key, label]) => message.replace(key, label), error)}</li>)}</ul></div> : base && scenarios ? <>
          <section className={styles.card} aria-labelledby="retirement-result"><p className={styles.stepLabel}>Step 2 · Your outlook</p><h3 id="retirement-result">{base.gap > 0 ? 'You have several ways to close the gap.' : base.depletedAge !== null ? 'On target now, but short later.' : 'Your plan covers the full timeline.'}</h3><p className={styles.note}>{isSampleBaseline ? 'This is the sample baseline. Enter your numbers before judging your plan.' : 'This is a projection, not a promise.'}</p>
            <div className={styles.targetOverview}><div className={styles.progressRing} style={{ background: `conic-gradient(var(--accent) ${Math.min(100, targetProgress ?? 100)}%, var(--border) 0)` }}><div><strong>{targetProgress === null ? '—' : `${Math.round(targetProgress)}%`}</strong><span>of savings target</span></div></div><p className={styles.note}>{targetProgress === null ? 'Outside income covers the first year’s modeled spending.' : `Projected savings compared with the amount needed to support your first retirement year at a ${input.withdrawalRate}% initial withdrawal assumption.`}<br />The 4% rule sets a starting target; it does not guarantee 30 years of withdrawals. Actual return order and losses can materially change the outcome.</p></div>
            <div className={styles.metrics}><div><span>Projected savings at {input.retirementAge}</span><strong>{money(base.projected)}</strong></div><div><span>Planned yearly spending</span><strong>{money(input.annualSpending)}</strong></div><div><span>Savings target at retirement</span><strong>{money(base.target)}</strong></div><div><span>{base.gap > 0 ? 'Gap to savings target' : 'Above savings target'}</span><strong>{money(Math.abs(base.gap))}</strong></div></div>
            <p>{base.depletedAge !== null ? `The model cannot cover all planned spending from about age ${base.depletedAge.toFixed(1)}.` : `The model covers planned spending through age ${input.endAge}, ending with ${money(base.endingBalance)}.`}</p>
            {base.gap > 0 ? <><p>{base.extraMonthly === null ? 'There is no accumulation period left in this scenario. Try changing spending, income or retirement timing.' : `${money(base.extraMonthly)} more per month would close the savings-target gap under these assumptions. It does not guarantee funding through age ${input.endAge}.`}</p><div className={styles.leverGrid} aria-label="Ways to improve the projection">{leverScenarios.map(lever => <article key={lever.label}><span>{lever.label}</span><strong>{lever.scenario.gap > 0 ? `${money(lever.scenario.gap)} gap` : 'Savings target covered'}</strong><small>{lever.detail}{lever.scenario.depletedAge !== null ? ` · short near ${lever.scenario.depletedAge.toFixed(0)}` : ` · modeled through ${input.endAge}`}</small></article>)}</div></> : null}
          </section>
          <SavingsComparison input={input} projected={base.projected}/>
          <figure className={styles.card}><p className={styles.stepLabel}>Step 3</p><h3>Explore the journey</h3><p className={styles.note}>Move through time to see how your balance could change.</p>
            <div className={styles.axis}><span>Balance · $0 at bottom</span><span>Scale up to {money(maxBalance)}</span></div>
            <svg className={styles.chart} viewBox="0 0 800 250" role="img" aria-label={`Three illustrative savings paths from age ${input.currentAge} to ${input.endAge}. Full values are in the scenario table and yearly breakdown below.`}>
              {[0, .5, 1].map(fraction => <g key={fraction}><line x1="45" x2="745" y1={y(maxBalance * fraction)} y2={y(maxBalance * fraction)} className={styles.grid} /></g>)}
              <line x1={x(input.retirementAge)} x2={x(input.retirementAge)} y1="25" y2="210" className={styles.retirementLine} />
              <text x={x(input.retirementAge) + 5} y="20" className={styles.chartEventLabel}>Retire {input.retirementAge}</text>
              {input.socialSecurity > 0 && input.socialSecurityAge >= input.currentAge && input.socialSecurityAge <= input.endAge ? <g><line x1={x(input.socialSecurityAge)} x2={x(input.socialSecurityAge)} y1="35" y2="210" className={styles.incomeLine} /><text x={x(input.socialSecurityAge) + 5} y="36" className={styles.chartIncomeLabel}>Income starts {input.socialSecurityAge}</text></g> : null}
              {base.depletedAge !== null ? <g><line x1={x(base.depletedAge)} x2={x(base.depletedAge)} y1="48" y2="210" className={styles.depletionLine} /><text x={x(base.depletedAge) + 5} y="50" className={styles.chartDepletionLabel}>Shortfall {base.depletedAge.toFixed(1)}</text></g> : null}
              {scenarios.map((scenario, index) => <path key={scenario.label} d={scenario.points.map((point, i) => `${i ? 'L' : 'M'}${x(point.age)} ${y(point.balance)}`).join(' ')} className={`${styles.path} ${styles[`path${index}`]}`} />)}
              {selectedPoint ? <g><line x1={x(selectedAge)} x2={x(selectedAge)} y1="25" y2="210" stroke="var(--accent)" opacity=".4" /><circle cx={x(selectedAge)} cy={y(selectedPoint.balance)} r="5" fill="var(--accent)" stroke="var(--card)" strokeWidth="2" /></g> : null}
            </svg><div className={styles.axis}><span>Start {input.currentAge}</span><span>Retire {input.retirementAge}</span><span>Through {input.endAge}</span></div><figcaption className={styles.legend}><span>– – Lower returns</span><span>━ Your assumptions</span><span>··· Higher returns</span>{input.socialSecurity > 0 ? <span>│ Outside income starts</span> : null}</figcaption>
            <div className={styles.explorer}><label htmlFor="explore-retirement-age">Explore your journey <strong>Age {selectedAge}</strong></label><input id="explore-retirement-age" type="range" min={input.currentAge} max={input.endAge} step="1" value={selectedAge} onChange={event => setExploreAge(Number(event.target.value))} /><output htmlFor="explore-retirement-age">{selectedPoint ? money(selectedPoint.balance) : '—'} <span>under your assumptions · {selectedAge < input.retirementAge ? 'saving years' : 'retirement years'}</span></output></div>
          </figure>
          <div className={styles.tableWrap}><table><caption>Return scenarios</caption><thead><tr><th>Scenario</th><th>Returns before / after</th><th>At retirement</th><th>Spending covered?</th></tr></thead><tbody>{scenarios.map(scenario => <tr key={scenario.label}><th scope="row">{scenario.label}</th><td>{scenario.preReturn}% / {scenario.postReturn}%</td><td>{money(scenario.projected)}</td><td>{scenario.depletedAge === null ? `Through ${input.endAge}` : `Short from ${scenario.depletedAge.toFixed(1)}`}</td></tr>)}</tbody></table></div>
          <details className={styles.card}><summary>Balance milestones</summary><div className={styles.tableTools}><p className={styles.note}>Five-year intervals plus retirement and income milestones.</p><button type="button" onClick={() => setShowAnnual(value => !value)}>{showAnnual ? 'Show milestones' : 'Show every year'}</button></div><div className={styles.tableWrap}><table><caption>Today&apos;s dollars · end-of-year values after the starting age</caption><thead><tr><th>Age</th>{scenarios.map(s => <th key={s.label}>{s.label}</th>)}</tr></thead><tbody>{milestonePoints.map(point => { const index = base.points.findIndex(item => item.age === point.age); return <tr key={point.age}><th scope="row">{point.age}{point.age === input.retirementAge ? ' · retire' : point.age === input.socialSecurityAge && input.socialSecurity > 0 ? ' · income' : ''}</th>{scenarios.map(s => <td key={s.label}>{money(s.points[index].balance)}</td>)}</tr>; })}</tbody></table></div></details>
        </> : null}
      </div>
    </div>
    <details className={styles.card}><summary>How this estimate works</summary><p>All displayed money is in today’s purchasing power. Effective monthly real returns remove inflation from the annual return assumptions. Contributions arrive at month-end until retirement; withdrawals occur at month-start afterward. Contributions, spending and outside income therefore rise with inflation in nominal dollars. Fixed pensions or rents may not behave this way.</p><p>The savings target divides first-year spending not covered by outside income by your chosen initial withdrawal rate. For example, $50,000 of investment-funded spending at 4% produces a $1.25 million savings target. That 4% figure is only an initial-withdrawal rule of thumb: it does not guarantee a 30-year retirement, and this smooth-return projection cannot model sequence-of-returns risk. The separate spending path tests the selected horizon directly. Delayed Social Security is included only from the selected starting age. Extra savings shown close only the savings-target gap.</p><p>Returns are smooth assumptions. Taxes, benefit eligibility, changing benefit laws, debt, healthcare shocks and the order of market gains and losses are not modeled. Include taxes and healthcare in your spending estimate. Net rent means after property costs; rental and other income are not guaranteed. Once savings cannot cover spending, the shortfall remains flagged; the chart still marks when later outside income begins so you can see the transition.</p><p><a href="https://retirementcalculator.nga.finra.org/" target="_blank" rel="noopener noreferrer">FINRA retirement calculator and assumptions ↗</a> · <a href="https://www.ssa.gov/OACT/quickcalc/" target="_blank" rel="noopener noreferrer">Social Security estimates ↗</a></p></details>
  </section>;
}
