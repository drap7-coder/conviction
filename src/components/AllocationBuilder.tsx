"use client";
import { useState } from 'react';
import Link from 'next/link';
import { ASSET_CLASSES, contributionPreview } from '@/lib/retirement/allocation';
import styles from './RetirementPlanner.module.css';
const dollars = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const parse = (s: string) => s.trim() ? Number(s) : NaN;
const colors = ['#69dfc9', '#82baff', '#ffc187'];
const presets = [[40, 50, 10], [60, 35, 5], [80, 15, 5]];
const suggestedReturns = [
  { pre: 4.5, post: 3, label: 'More conservative planning range' },
  { pre: 6, post: 4, label: 'Balanced planning range' },
  { pre: 7, post: 4.5, label: 'Growth-oriented planning range' },
];
export function AllocationBuilder({onUseReturns}: {onUseReturns:(pre:number,post:number)=>void}) {
  const [balances, setBalances] = useState(['0', '0', '0']);
  const [targets, setTargets] = useState(['60', '35', '5']);
  const [contribution, setContribution] = useState('500');
  const amounts = balances.map(parse);
  const weights = targets.map(parse);
  const budget = parse(contribution);
  const validTarget = weights.every(n => Number.isFinite(n) && n >= 0 && n <= 100) && Math.abs(weights.reduce((a,b)=>a+b,0)-100) < 1e-6;
  const valid = validTarget && [...amounts, budget].every(n => Number.isFinite(n) && n >= 0 && n <= 1e9);
  const rows = valid ? contributionPreview(amounts, weights, budget) : null;
  const total = amounts.reduce((a, b) => a + b, 0);
  const presetIndex = presets.findIndex(preset => preset.every((value, index) => value === weights[index]));
  const returnGuide = suggestedReturns[presetIndex];
  return <section id="allocation-builder" className={styles.allocation} aria-labelledby="allocation-title">
    <header className={styles.allocationHeader}>
      <div>
        <h2 id="allocation-title">Where would new savings go?</h2>
        <p>Choose a target or enter your own. See how a contribution could move you closer.</p>
      </div>
      {validTarget ? <div className={styles.mixOverview}>
        <div className={styles.mixDonut} aria-hidden="true" style={{ background:
          `conic-gradient(${colors[0]} 0% ${weights[0]}%, ${colors[1]} ${weights[0]}% ${weights[0]+weights[1]}%, ${colors[2]} 0)` }}>
          <div><strong>{weights[0]}%</strong><span>Stocks</span></div>
        </div>
        <div className={styles.mixLegend} aria-live="polite">
          {ASSET_CLASSES.map((name,i)=><p key={name}><i style={{background:colors[i]}}/><span>{name}</span><strong>{weights[i]}%</strong></p>)}
        </div>
      </div> : <p role="status">Target percentages must total 100%.</p>}
    </header>
    <p className={styles.note}>Examples only. Nothing is imported, saved or traded. Your forecast changes only if you apply assumptions.</p>
    <div className={styles.allocationLayout}>
      <div><h3>1. Choose a target mix</h3><div className={styles.presets}>{presets.map(preset => <button key={preset[0]} type="button" aria-pressed={preset.every((n, i) => n === weights[i])} onClick={() => setTargets(preset.map(String))}>
          <span className={styles.miniMix} aria-hidden="true">{preset.map((n,i)=><i key={i} style={{width:n+'%',background:colors[i]}}/>)}</span>
          {preset[0]}% stocks<span>{preset[1]}% bonds · {preset[2]}% cash</span></button>)}</div>
        {returnGuide ? <div className={styles.returnGuide}><span>{returnGuide.label}</span><strong>{returnGuide.pre}% before retirement · {returnGuide.post}% in retirement</strong><p>Example annual returns before inflation. Applying changes only these two assumptions. Your actual mix, fees and market path can produce very different results.</p><Link href="/retirement" onClick={event => { if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) onUseReturns(returnGuide.pre,returnGuide.post); }}>Use these assumptions in my plan</Link></div> : <p className={styles.note}>Custom mix · Set your own returns in Your plan.</p>}
        <p className={styles.note}>Illustrations only. Stocks carry market risk; bonds carry interest-rate and credit risk; cash can lose purchasing power. More categories do not automatically mean adequate diversification.</p>
        <p className={styles.note}>Include cash held outside your portfolio.</p>
        <div className={styles.mixInputs}>{ASSET_CLASSES.map((name, index) => <div key={name}><strong>{name}</strong><label>Current value ($)<input type="number" min="0" max="1000000000" step="any" aria-label={`${name} current value ($)`} value={balances[index]} onChange={event => setBalances(previous => previous.map((value, i) => i === index ? event.target.value : value))} /></label><label>Target (%)<input type="number" min="0" max="100" step="any" aria-label={`${name} target (%)`} value={targets[index]} onChange={event => setTargets(previous => previous.map((value, i) => i === index ? event.target.value : value))} /></label></div>)}</div>
        <label className={styles.field}>2. New money to allocate ($)<input type="number" min="0" max="1000000000" step="0.01" value={contribution} onChange={event => setContribution(event.target.value)} /></label>
        {!valid ? <p role="alert" className={styles.note}>Enter amounts from $0 to $1 billion and target percentages totaling exactly 100%.</p> : null}
      </div>
      <div className={styles.mixPreview}>{rows ? <>
        <h3>3. Preview your next contribution</h3><p className={styles.note}>{total === 0 ? 'With no starting balances, new money follows the target percentages.' : 'New money goes toward underweight categories. A small contribution may leave the mix short of your target.'}</p>
        {rows.map((row, index) => <div className={styles.allocationRow} key={row.name}><div><strong>{row.name}</strong><strong>{dollars(row.add)}</strong></div><div className={styles.mixBar}><span style={{ width: `${row.afterPct}%`, background: colors[index] }} /><i style={{ left: `${row.target}%` }} /></div><p>{row.beforePct.toFixed(1)}% now → {row.afterPct.toFixed(1)}% after · target {row.target}%</p></div>)}
        <p className={styles.note}>Illustrative allocation of {dollars(Math.round(budget * 100) / 100)}. No sales modeled. Dollars are distributed in proportion to shortfalls against the target after adding your contribution, with rounding to cents.</p>
      </> : <p>Your mix preview appears when the inputs are valid.</p>}</div>
    </div>
    <details className={styles.efficiency}><summary>Build efficiently: what to check before investing</summary><div className={styles.efficiencyGrid}><article><h3>Look inside the funds</h3><p>Two funds can own many of the same companies. Check underlying holdings, geographic exposure and concentration—not just the number of funds.</p></article><article><h3>Check the full cost</h3><p>Compare expense ratios, account fees and trading costs. This preview does not calculate taxes, fund overlap or account-specific restrictions.</p></article><article><h3>Use your contribution plan</h3><p>New contributions can help restore a chosen mix without selling. Review your horizon, cash needs, and ability to handle losses before choosing that mix.</p></article></div><a href="https://www.investor.gov/additional-resources/general-resources/publications-research/info-sheets/beginners-guide-asset" target="_blank" rel="noopener noreferrer">Investor.gov: allocation, diversification and rebalancing ↗</a></details>
  </section>;
}
