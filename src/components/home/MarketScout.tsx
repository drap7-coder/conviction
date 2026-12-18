'use client';

import Link from 'next/link';
import { useState } from 'react';
import { homeChart } from '@/lib/market/home-editorial';
import type { StockHistoryPoint } from '@/lib/market/quotes';
import { signed, stamp, type Signal } from './briefing';
import s from './Producer.module.css';

const markets = [['SPY','S&P 500'],['QQQ','Nasdaq 100'],['GLD','Gold'],['USO','Oil']] as const;

export function MarketScout({ signals, history }: {
  signals: Record<string, Signal>;
  history: Record<string, StockHistoryPoint[]>;
}) {
  const [ticker, select] = useState<string>('SPY');
  const chart = homeChart(history[ticker] ?? []);
  const active = signals[ticker];
  const rate = signals['^TNX'];
  return <section className={s.scout} aria-label="Explore market ETFs">
    <div className={s.picks}>{markets.map(([symbol, label]) => {
      const item = signals[symbol];
      return <button key={symbol} type="button" aria-pressed={ticker === symbol} onClick={() => select(symbol)}>
        {label}<strong className={item.move === null || !item.move ? '' : item.move > 0 ? s.metricUp : s.metricDown}>
          {signed(item.move)}
        </strong>
      </button>;
    })}</div>
    <div className={s.plot} aria-live="polite">
      <div><b>{ticker} · {active.value === null ? 'Price unavailable' : '$' + active.value.toFixed(2)}</b>
        <small>{stamp(active.asOf)} · Regular session</small>
      </div>
      {chart ? <div><svg role="img" aria-label={ticker + ' intraday prices from ' + stamp(chart.first) + ' to ' + stamp(chart.last)} viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={chart.path + ' L100 100 L0 100 Z'} fill="currentColor" opacity=".12"/>
        <path d={chart.path} stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none"/>
      </svg><small>Range ${chart.low.toFixed(2)} – ${chart.high.toFixed(2)} · through {stamp(chart.last)}</small></div> : <small>Intraday chart unavailable</small>}
      <Link href={'/companies/' + ticker}>Research {ticker} →</Link>
    </div>
    <div className={s.shortcuts}><span>10Y yield · {rate.value === null ? '—' : rate.value.toFixed(2) + '%'} · {stamp(rate.asOf)}</span>
      <Link href="/pulse?view=movers">Top movers →</Link>
      <Link href="/portfolio">My portfolio →</Link>
      <Link href="/portfolio?view=watchlist">My watchlist →</Link>
    </div>
  </section>;
}
