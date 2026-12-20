"use client";
import { useState } from "react";
import s from "./Edition.module.css";

const usd = (value: number) => value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
function Bar({value}: {value: number}) {
  return <div aria-hidden="true" className={s.bar}><span style={{width: Math.min(100,value)+"%"}} /></div>;
}
export function Concentration({items}: {items: {ticker:string; weight:number | null}[]}) {
  const [drop,setDrop] = useState(10);
  if (!items.length || items.some(i => i.weight == null || !Number.isFinite(i.weight) || i.weight < 0)) return null;
  const weights = new Map<string,number>();
  for (const i of items) weights.set(i.ticker,(weights.get(i.ticker) ?? 0) + (i.weight ?? 0));
  const sorted = [...weights].sort((a,b) => b[1]-a[1]);
  if (Math.abs(sorted.reduce((n,item) => n+item[1],0)-100) > .1) return null;
  const [ticker,weight] = sorted[0];
  return <section className={s.panel}>
    <span className={s.kicker}>Concentration test</span>
    <h3>How much depends on {ticker}?</h3>
    <p>{ticker} represents {weight.toFixed(1)}% of the holdings shown.</p>
    <Bar value={weight}/>
    <label>Simulate a {drop}% drop in {ticker}
      <input type="range" min="1" max="50" value={drop} onChange={e=>setDrop(Number(e.target.value))}/>
    </label>
    <p aria-live="polite">If everything else stayed flat, these holdings would fall <strong>{(weight*drop/100).toFixed(2)}%</strong> overall.</p>
    <p>This illustration excludes indirect exposure through funds.</p>
  </section>;
}
