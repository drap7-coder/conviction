import { useId, useState } from 'react';
import { projectRetirement, type RetirementInputs, type RetirementScenario } from '@/lib/retirement/model';
import { ageLabel, previewInputs, type Trial, type PreviewKey as Mode } from '@/lib/retirement/preview';
import s from './RetirementPreview.module.css';

const usd = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0}).format;
const modes = { monthlySavings:'Save more', retirementAge:'Retire later', annualSpending:'Spend less' };
const coverage = (plan:RetirementScenario,end:number) => plan.depletedAge === null
  ? `Spending covered through age ${end}` : `First spending gap near age ${ageLabel(plan.depletedAge)}`;

export function RetirementPreview({input, base, sample, update, selectedAge, onAgeChange}: {
  selectedAge:number|null; onAgeChange:(age:number)=>void;
  input:RetirementInputs; base:RetirementScenario; sample:boolean; update:(key:Mode, value:string)=>void;
}) {
  const [trial,setTrial] = useState<Trial | null>(null);
  const id = useId();
  const {key,amount,limits,next} = previewInputs(input,trial);
  const result = key ? projectRetirement(next) : base;
  const age = Math.max(input.currentAge, Math.min(input.endAge, selectedAge ?? next.retirementAge));
  const balance = result.points[age-input.currentAge].balance;
  const delta = result.projected - base.projected;
  const difference = key === 'annualSpending'
    ? `${usd(input.annualSpending-next.annualSpending)} less spending per year`
    : Math.abs(delta) < .5 ? 'Same projected savings'
    : `${usd(Math.abs(delta))} ${delta > 0 ? 'more' : 'less'} at retirement`;
  const high = Math.max(1,...base.points.map(p=>p.balance),...result.points.map(p=>p.balance));
  const x = (age:number) => 6+388*(age-input.currentAge)/(input.endAge-input.currentAge);
  const y = (value:number) => 144-132*value/high;
  const path = (plan:RetirementScenario) => plan.points.map(p=>x(p.age)+','+y(p.balance)).join(' ');
  const line = path(result);
  const description = key === 'monthlySavings' ? `Save ${usd(next.monthlySavings)} a month (+${usd(amount)})`
    : key === 'annualSpending' ? `Spend ${usd(next.annualSpending)} a year (−${amount}%)`
    : `Retire at ${next.retirementAge} instead of ${input.retirementAge}`;
  return <section className={s.preview} aria-labelledby="retirement-title">
    <div className={s.top}>
      <div>
        <div className={s.kicker}>{sample ? 'Example plan' : 'Your assumptions'}{key && ' · Preview'}</div>
        <h2 id="retirement-title">Savings at age {next.retirementAge}<strong>{usd(result.projected)}</strong></h2>
        <div className={s.outlook} aria-live="polite">{coverage(result,input.endAge)}</div>
        <div className={s.context}>{key ? `${difference}. Current plan · ${usd(base.projected)} at ${input.retirementAge}. ${coverage(base,input.endAge)}.` :
          `Saving ${usd(input.monthlySavings)}/month · Spending ${usd(input.annualSpending)}/year in retirement`}</div>
      </div>
      <div className={s.graph}>
        <div className={s.legend}><span>{key ? 'Preview' : 'Projected balance'}</span>{key && <span>Current plan</span>}</div>
        <svg viewBox="0 0 400 150" role="img" aria-label={`Balance from age ${input.currentAge} to ${input.endAge}. At retirement ${usd(result.projected)}, ending at ${usd(result.endingBalance)}.`}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#52baff" stopOpacity=".42"/><stop offset="1" stopColor="#338cff" stopOpacity=".02"/></linearGradient></defs>
          {[12,56,100,144].map(v=><path key={v} d={`M6 ${v}h388`} stroke="#344455" strokeDasharray="2 4"/>)}
          <polygon points={`6,144 ${line} 394,144`} fill={`url(#${id})`}/>
          <path d={`M${x(next.retirementAge)} 8V144`} stroke="#90d1fc" strokeDasharray="3 4"/>
          <polyline points={line} fill="none" stroke="#68c7ff" strokeWidth="3" strokeLinejoin="round"/>
          {key && <polyline points={path(base)} fill="none" stroke="#d0d6e0" strokeDasharray="5 5" strokeWidth="1.8"/>}
          <path d={`M${x(age)} ${y(balance)}V144`} stroke="#bbebff" strokeWidth="1.5"/>
          <circle cx={x(age)} cy={y(balance)} r="5" fill="#102337" stroke="#bbebff" strokeWidth="3"/>
        </svg>
        <label className={s.scrub}>
          <input type="range" min={input.currentAge} max={input.endAge} value={age}
            aria-label="Explore balance by age" aria-valuetext={`Age ${age}, ${usd(balance)}`}
            onChange={event=>onAgeChange(Number(event.target.value))}/>
          <span>{key ? 'Preview' : 'Balance'} at {age} · {usd(balance)}</span>
        </label>
        <div className={s.axis}><span>Age {input.currentAge}</span><span>Age {input.endAge}</span></div>
      </div>
    </div>
    <div className={s.options} role="group" aria-label="Preview a change">
      <button type="button" aria-pressed={!key} onClick={()=>setTrial(null)}>Current plan</button>
      {(Object.keys(modes) as Mode[]).map(k=><button type="button" key={k} disabled={!limits[k]} aria-pressed={k===key}
        onClick={()=>setTrial({key:k,amount:k==='monthlySavings'?100:k==='annualSpending'?10:2})}>{modes[k]}</button>)}
    </div>
    {key && <div className={s.change}>
      <label>{description}<input type="range" aria-label={modes[key]} aria-valuetext={description} min={key==='monthlySavings'?25:1} max={limits[key]} step={key==='monthlySavings'?25:1} value={amount} onChange={e=>setTrial({key,amount:Number(e.target.value)})}/></label>
      <button type="button" onClick={()=>{update(key,String(next[key]));setTrial(null)}}>Apply to plan</button>
    </div>}
    <div className={s.bottom}><a href="#retirement-start">{sample ? 'Start your plan' : 'Edit plan'} ↓</a>
      <span>{key ? 'Preview only until applied' : 'Illustration only'} · Today’s dollars · Nothing saved</span></div>
  </section>;
}
