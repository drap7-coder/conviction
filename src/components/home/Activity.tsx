'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { subscribeMarketData } from '@/lib/market/client-market-data';
import { getLivePrice } from '@/lib/market/live-quote';
import { companyDetailHref } from '@/lib/market/company-detail-href';
import { signed } from './briefing';
import s from './Producer.module.css';

type Leader = { ticker: string; name: string; move: number | null; session: string };

export function Activity() {
  const [leaders, setLeaders] = useState<Leader[]>([]);
  useEffect(() => {
    const sub = subscribeMarketData({
      trendingLimit: 5,
      onTrending: ({ companies }) => setLeaders(companies.slice(0, 5).flatMap(({ticker, quote, companyName}) => {
        if (!quote) return [];
        const live = getLivePrice(quote);
        return [{ ticker, name: companyName ?? ticker, move: live.changePercent ?? null, session: live.label ?? '' }];
      })),
    });
    return () => sub.unsubscribe();
  }, []);
  if (!leaders.length) return null;
  return <nav className={s.activity} aria-label="Stocks ranked by activity in the IQBulls universe">
    <Link href="/pulse?view=movers" title="Ranked by dollar volume and size of price move among stocks tracked by IQBulls">Activity leaders →</Link>
    <ol>{leaders.map(({ticker, name, move, session}, i) =>
      <li key={ticker}>
        <Link href={companyDetailHref(ticker) ?? '/pulse?view=movers'} title={name}>
          <small>{i+1}</small> {ticker}
          <span className={!move ? '' : move > 0 ? s.metricUp : s.metricDown}>{signed(move)}</span>
          <small>{session}</small>
        </Link>
      </li>)}</ol>
  </nav>;
}
