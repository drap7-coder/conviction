'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { StoryLens } from '@/components/StoryLens';
import { frontStories, headlineParts } from '@/lib/front-page';
import type { Dispatch } from '@/lib/world-desk';
import { subscribeMarketData } from '@/lib/market/client-market-data';
import type { StockQuote } from '@/lib/market/quotes';
import { buildBrief } from './briefing';
import { MarketScout } from './MarketScout';
import { Photo, Credits } from './WorldDesk';
import s from './Producer.module.css';
import f from './FrontPage.module.css';

function Markets() {
  const [quotes,setQuotes] = useState<StockQuote[]>();
  useEffect(() => {
    const timeout = window.setTimeout(() => setQuotes(prev => prev ?? []), 10000);
    const sub = subscribeMarketData({quoteTickers:['SPY','QQQ','GLD','USO'], onQuotes:setQuotes});
    return () => { window.clearTimeout(timeout); sub.unsubscribe(); };
  },[]);
  const {signals,headline} = buildBrief(quotes ?? [], [], new Date());
  return <aside className={s.desk} aria-label="Markets and your brief">
    <div className={s.sectionHead}><h2>Markets</h2><Link href="/finance">Market Brief →</Link></div>
    {!quotes ? <p className={f.loading} role="status">Checking markets…</p> :
      !Object.values(signals).some(item=>item.usable) ? <p>Market quotes are unavailable.</p> : <>
        <p className={s.summary}>{headline}</p>
        <MarketScout compact signals={signals} history={Object.fromEntries(quotes.map(q=>[q.ticker,q.sparkline]))}/>
      </>}
    <Link href="/for-you" className={f.invite}>
      <Image src="/iqbulls-bull.png" width={62} height={62} alt=""/>
      <span><strong>For You <span aria-hidden="true">→</span></strong>Catch up on the companies you follow.</span>
    </Link>
  </aside>;
}

function DispatchStory({row, lead=false}:{row:Dispatch;lead?:boolean}) {
  const [primary,...others] = row.sources;
  const {title,detail} = headlineParts(row.text);
  const Heading = lead ? 'h2' : 'h3';
  return <article className={lead ? s.lead : f.story}>
    {!lead && row.image && <div className={f.thumb}><Photo src={row.image} url={primary.url}/></div>}
    <div className={s.kicker}>{row.topic}</div>
    <Heading className={title.length>165 ? f.long : undefined}>
      <a href={primary.url} target="_blank" rel="noopener noreferrer">{title}</a>
    </Heading>
    <div className={f.meta}>
      <a href={primary.url} target="_blank" rel="noopener noreferrer">{primary.host} ↗</a>
      <time dateTime={row.day}>{new Date(row.day).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})}</time>
      <details>
        <summary>{others.length ? 'Compare '+row.sources.length+' sources' : 'Sources'}</summary>
        {row.sources.map(item=><a key={item.host} href={item.url} target="_blank" rel="noopener noreferrer">{item.host} ↗</a>)}
        <a href={row.page}>Original summary ↗</a>
      </details>
    </div>
    <StoryLens text={row.text} kind="summary" sources={row.sources.length}/>
    {lead && <div className={f.art}><Photo src={row.image} url={primary.url} lead fallback="/world-edition.webp"/></div>}
    {detail && (lead ? <p className={s.deck}>{detail}</p> :
      <details className={f.extra}><summary>More context</summary><p>{detail}</p></details>)}
  </article>;
}

export function WorldDesk({rows}:{rows:Dispatch[]}) {
  const [lead,...rest] = frontStories(rows);
  return <section className={f.cover} aria-label="World briefing">
    <div className={s.front}>
      {lead ? <DispatchStory row={lead} lead/> : <article className={s.lead}>
        <h2>World reports are temporarily unavailable.</h2>
        <Link href="/news">News Explorer →</Link>
      </article>}
      <Markets/>
    </div>
    {rest.length > 0 && <section className={f.roundup}>
      <div className={s.sectionHead}><h2>More from around the world</h2><Link href="/news">News Explorer →</Link></div>
      <div className={f.columns}>{rest.map(row=><DispatchStory key={row.text} row={row}/>)}</div>
    </section>}
    {!rest.length && lead && <Link href="/news">News Explorer →</Link>}
    <Credits/>
  </section>;
}
