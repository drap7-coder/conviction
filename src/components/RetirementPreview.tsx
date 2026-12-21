import { useEffect, useId, useRef, useState } from 'react';
import { CalendarPlus, Flag, Pause, Play, PiggyBank, RotateCcw, Sunset, Wallet } from 'lucide-react';
import { projectRetirement, type RetirementInputs, type RetirementScenario } from '@/lib/retirement/model';
import { ageLabel, previewInputs, type Trial, type PreviewKey as Mode } from '@/lib/retirement/preview';
import s from './RetirementPreview.module.css';

const usd = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',maximumFractionDigits:0}).format;
const modes = { monthlySavings:'Save more', retirementAge:'Retire later', annualSpending:'Spend less' };
const icons = { monthlySavings:PiggyBank, retirementAge:CalendarPlus, annualSpending:Wallet };
const presets = { monthlySavings:100, retirementAge:2, annualSpending:10 };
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
  const [playAge,setPlayAge] = useState<number | null>(null);
  const [paused,setPaused] = useState(false);
  const playing = playAge !== null;
  const graph = useRef<HTMLDivElement>(null);
  const age = playAge ?? Math.max(input.currentAge, Math.min(input.endAge, selectedAge ?? next.retirementAge));
  function jump(year:number) {
    setPlayAge(null);
    setPaused(false);
    onAgeChange(year);
  }
  function choose(value: Trial | null) {
    setTrial(value);
    setPlayAge(null);
    setPaused(false);
    onAgeChange(previewInputs(input,value).next.retirementAge);
  }
  useEffect(()=>{
    if (playAge === null) return;
    const stop = () => {
      setPlayAge(null);
      setPaused(playAge < input.endAge);
      onAgeChange(playAge);
    };
    const delay = playAge === next.retirementAge ? 1200 : Math.max(145,8500/(input.endAge-input.currentAge));
    const timer = window.setTimeout(()=>{
      if (playAge >= input.endAge || document.hidden || !graph.current?.getClientRects().length) stop();
      else setPlayAge(playAge+1);
    },delay);
    return () => window.clearTimeout(timer);
  },[playAge,input.currentAge,input.endAge,next.retirementAge,onAgeChange]);
  const balance = result.points[age-input.currentAge].balance;
  const delta = result.projected - base.projected;
  const difference = key === 'annualSpending'
    ? `${usd(input.annualSpending-next.annualSpending)} less spending per year`
    : Math.abs(delta) < .5 ? 'Same projected savings'
    : `${usd(Math.abs(delta))} ${delta > 0 ? 'more' : 'less'} at retirement`;
  const high = Math.max(1,...base.points.map(p=>p.balance),...result.points.map(p=>p.balance));
  const stops = [
    ...(input.currentAge === next.retirementAge ? [] : [{label:'Today', value:input.currentAge}]),
    {label:'Retire', value:next.retirementAge},
    {label:'Plan end', value:input.endAge},
  ];
  const x = (age:number) => 6+388*(age-input.currentAge)/(input.endAge-input.currentAge);
  const y = (value:number) => 144-132*value/high;
  const path = (plan:RetirementScenario) => plan.points.map(p=>x(p.age)+','+y(p.balance)).join(' ');
  const line = path(result);
  const description = key === 'monthlySavings' ? `Save ${usd(next.monthlySavings)} a month (+${usd(amount)})`
    : key === 'annualSpending' ? `Spend ${usd(next.annualSpending)} a year (−${amount}%)`
    : `Retire at ${next.retirementAge} instead of ${input.retirementAge}`;
  function optionLabel(mode: Mode) {
    const value = mode === key ? amount : Math.min(presets[mode],limits[mode]);
    if (!value) return "Unavailable";
    if (mode === "monthlySavings") return `+${usd(value)}/month`;
    if (mode === "annualSpending") return `−${value}% spending`;
    return `Age ${input.retirementAge + value}`;
  }
  return <section className={s.preview} aria-labelledby="retirement-title">
    <div className={s.scene}>
      <div className={s.hero}>
        <div className={s.heroTools}>
          <div className={s.kicker}><Sunset size={18} aria-hidden="true"/>{sample ? 'Example plan' : 'Your assumptions'}{key && ' · Preview'}</div>
          <a href="#retirement-start">{sample ? 'Start your plan' : 'Edit plan'} ↓</a>
        </div>
        <h2 id="retirement-title">Projected savings at {next.retirementAge}<strong>{usd(result.projected)}</strong></h2>
        <div className={s.outlook} aria-live="polite">{coverage(result,input.endAge)}</div>
        <div className={s.context}>{key ? difference :
          `Saving ${usd(input.monthlySavings)}/month · Spending ${usd(input.annualSpending)}/year in retirement`}</div>
      </div>
    </div>
    <div className={s.top}>
      <div className={s.graph} ref={graph}>
        <div className={s.readout}><span>Age {age} · {age < next.retirementAge ? 'Saving' : 'Retirement'}</span><strong>{usd(balance)}</strong></div>
        <div className={s.legend}><span>{key ? 'Preview' : 'Projected balance'}</span>{key && <span>Current plan</span>}</div>
        <div className={s.plot}>
          <svg viewBox="0 0 400 150" preserveAspectRatio="none" role="img" aria-label={`Balance from age ${input.currentAge} to ${input.endAge}. At retirement ${usd(result.projected)}, ending at ${usd(result.endingBalance)}.`}>
          <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#57e3cd" stopOpacity=".46"/><stop offset="1" stopColor="#338cff" stopOpacity=".02"/></linearGradient></defs>
          {[12,56,100,144].map(v=><path key={v} d={`M6 ${v}h388`} stroke="#344455" strokeDasharray="2 4"/>)}
          <polygon points={`6,144 ${line} 394,144`} fill={`url(#${id})`}/>
          <path d={`M${x(next.retirementAge)} 8V144`} stroke="#90d1fc" strokeDasharray="3 4"/>
          <polyline points={line} fill="none" stroke="#60e4cd" strokeWidth="3" strokeLinejoin="round"/>
          {key && <polyline points={path(base)} fill="none" stroke="#d0d6e0" strokeDasharray="5 5" strokeWidth="1.8"/>}
          <path d={`M${x(age)} ${y(balance)}V144`} stroke="#bbebff" strokeWidth="1.5"/>
          <circle cx={x(age)} cy={y(balance)} r="11" fill="#86eaff" opacity=".22"/>
          <circle cx={x(age)} cy={y(balance)} r="5" fill="#102337" stroke="#bbebff" strokeWidth="3"/>
        </svg>
          <input className={s.scrub} type="range" min={input.currentAge} max={input.endAge} value={age}
            aria-label="Explore balance by age" aria-valuetext={`Age ${age}, ${usd(balance)}`}
            onChange={event=>jump(Number(event.target.value))}/>
        </div>
        <div className={s.stops}>{stops.map(stop=><button key={stop.label} type="button"
          aria-pressed={age===stop.value} onClick={()=>jump(stop.value)}>{stop.label} · {stop.value}</button>)}</div>
        <div className={s.playback}>
          <button type="button" onClick={()=>{
            if (playing) {
              onAgeChange(age);
              setPlayAge(null);
              setPaused(true);
            } else setPlayAge(paused && age<input.endAge ? age : input.currentAge);
          }}>
            {playing ? <Pause size={15} aria-hidden="true"/> : <Play size={15} aria-hidden="true"/>}
            {playing ? 'Pause' : paused ? 'Resume' : 'Play timeline'}
          </button>
          <span>Drag the chart to explore.</span>
        </div>
      </div>
      <div className={s.try}>
        <h3>What if?</h3>
        <div className={s.options} role="group" aria-label="Preview a change">
          <button type="button" aria-pressed={!key} onClick={()=>choose(null)}>
            {key ? <RotateCcw aria-hidden="true"/> : <Flag aria-hidden="true"/>}
            <span>Current plan<small>{key ? 'Reset preview' : `Age ${input.retirementAge}`}</small></span>
          </button>
          {(Object.keys(modes) as Mode[]).map(k=>{
            const Icon = icons[k];
            return <button type="button" key={k} disabled={!limits[k]} aria-pressed={k===key}
              onClick={()=>{if (key!==k) choose({key:k,amount:presets[k]});}}>
              <Icon aria-hidden="true"/><span>{modes[k]}<small>{optionLabel(k)}</small></span>
            </button>;
          })}
        </div>
        {key ? <div className={s.change}>
          <label>{description}<input type="range" aria-label={modes[key]} aria-valuetext={description} min={key==='monthlySavings'?25:1} max={limits[key]} step={key==='monthlySavings'?25:1} value={amount} onChange={e=>choose({key,amount:Number(e.target.value)})}/></label>
          <p className={s.effect} aria-live="polite">{difference} · {coverage(result,input.endAge)}</p>
          <p>Current plan · {usd(base.projected)} at {input.retirementAge}. {coverage(base,input.endAge)}.</p>
          <button type="button" onClick={()=>{update(key,String(next[key]));setTrial(null)}}>Apply to plan</button>
        </div> : <p className={s.hint}>Choose a change to see how it affects your plan.</p>}
      </div>
    </div>
    <div className={s.bottom}>
      <span>{key ? 'Preview only until applied' : 'Illustration only'} · Today’s dollars · Nothing saved</span></div>
  </section>;
}
