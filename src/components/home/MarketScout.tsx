'use client';

import Link from 'next/link';
import { useState } from 'react';
import { homeChart } from '@/lib/market/home-editorial';
import { signed, stamp, type Signal } from './briefing';
import type { StockHistoryPoint } from '@/lib/market/quotes';
import s from './Producer.module.css';

const markets = [['SPY','S&P 500'],['QQQ','Nasdaq 100'],['GLD','Gold'],['USO','Oil']] as const;

export function MarketScout({ signals, history, compact = false }: {
  compact?: boolean;
  signals: Record<string, Signal>;
  history: Record<string, StockHistoryPoint[]>;
}) {
  const [ticker, select] = useState('SPY');
  const [index, inspect] = useState<number | null>(null);
  const chart = signals[ticker].usable ? homeChart(history[ticker] ?? []) : null;
  const active = signals[ticker];
  const extended = chart && active.asOf && Date.parse(chart.last) > Date.parse(active.asOf);
  const rate = signals['^TNX'];
  const point = index === null ? undefined : chart?.points[index];
  const price = point?.close ?? (active.usable ? active.value : null);
  return <section aria-label="Explore market ETFs">
    <div className={s.picks}>{markets.map(([symbol, label]) => {
      const item = signals[symbol];
      return <button key={symbol} type="button" aria-pressed={ticker === symbol}
        onClick={() => { select(symbol); inspect(null); }}>
        {label}<strong className={!item.usable || !item.move ? '' : item.move > 0 ? s.metricUp : s.metricDown}>
          {item.usable ? signed(item.move) : '—'}
        </strong>
      </button>;
    })}</div>
    <div className={s.readout}>
      <strong>{ticker} {price === null ? '—' : '$' + price.toFixed(2)}</strong>
      <small>{point ? 'Chart' : active.session ?? 'Regular'} · {stamp(point?.date ?? active.asOf)}</small>
    </div>
    {chart ? <>
      <div className={s.plot}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs><linearGradient id="area" x2="0" y2="1"><stop stopColor="currentColor" stopOpacity=".37"/><stop offset="1" stopColor="currentColor" stopOpacity=".01"/></linearGradient></defs>
          <path d={chart.path + ' L100 100 L0 100 Z'} fill="url(#area)"/>
          <path d={chart.path} stroke="currentColor" strokeWidth="2.4" vectorEffect="non-scaling-stroke" fill="none"/>
        </svg>
        {point && <i style={{left: (Date.parse(point.date)-Date.parse(chart.first))/(Date.parse(chart.last)-Date.parse(chart.first))*100+'%'}}/>}
        <input type="range" aria-label={'Inspect '+ticker+' price history'} min="0" max={chart.points.length-1}
          value={index ?? chart.points.length-1} aria-valuetext={stamp(point?.date ?? chart.last)+' $'+(point ?? chart.points[chart.points.length-1]).close.toFixed(2)}
          onChange={e=>inspect(Number(e.target.value))}
          onFocus={()=>inspect(chart.points.length-1)} onBlur={()=>inspect(null)}
          onPointerMove={e=>{
            if(e.pointerType !== 'mouse') return;
            const rect=e.currentTarget.getBoundingClientRect();
            const start=Date.parse(chart.first);
            const at=start+(e.clientX-rect.left)/rect.width*(Date.parse(chart.last)-start);
            inspect(chart.points.reduce((nearest,p,i)=>Math.abs(Date.parse(p.date)-at)<Math.abs(Date.parse(chart.points[nearest].date)-at)?i:nearest,0));
          }} onPointerLeave={e=>{ if (e.pointerType === "mouse") inspect(null); }} />
      </div>
      <div className={s.range}><span>Low ${chart.low.toFixed(2)}</span><span>High ${chart.high.toFixed(2)}</span></div>
      <small>{extended ? 'Extended trading through' : 'Chart through'} {stamp(chart.last)} · Quotes may be delayed</small>
    </> : <p>Price history unavailable</p>}
    {!compact && <>
    <div className={s.range}><span>10Y Treasury {rate.usable && rate.value !== null ? rate.value.toFixed(2)+'%' : '—'}</span>
      <Link href={'/companies/'+ticker}>Research {ticker} →</Link></div>
    <div className={s.shortcuts}>
      <Link href="/pulse?view=movers">Movers</Link>
      <Link href="/portfolio">My portfolio</Link>
      <Link href="/portfolio?view=watchlist">My watchlist</Link>
    </div>
    </>}
  </section>;
}
