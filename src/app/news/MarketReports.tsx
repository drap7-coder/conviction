'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { MarketNarrativePulse } from '@/lib/market/market-narratives';
import type { Dispatch } from '@/lib/world-desk';
import { timeline, type Official } from '@/lib/news-timeline';
import { Credits, Photo, WorldReport } from '@/components/home/WorldDesk';
import { PulseNewsFeed } from '@/components/market/PulseNewsFeed';
import { StoryLens } from '@/components/StoryLens';
import s from '@/components/home/WorldDesk.module.css';

const tabs = ['Latest','World','Finance','Official','Compare'];
export default function MarketReports({rows,official}:{rows:Dispatch[];official:Official}) {
  const router = useRouter();
  const section = useSearchParams().get('section');
  const tab = tabs.find(t=>t.toLowerCase()===section) ?? 'Latest';
  const [data,setData] = useState<MarketNarrativePulse>();
  const [failed,setFailed] = useState(false);
  const [topic,setTopic] = useState('');
  const [limit,setLimit] = useState(12);
  useEffect(()=>{setTopic('');setLimit(12)},[tab]);
  useEffect(()=>{
    let active=true;
    let last=0;
    const controller = new AbortController();
    async function load() {
      if(document.hidden || Date.now()-last<300000) return;
      if(last) router.refresh();
      last=Date.now();
      try {
        const res=await fetch('/api/market/news',{signal:AbortSignal.any([controller.signal,AbortSignal.timeout(20000)])});
        if(!res.ok) throw Error();
        const payload=await res.json();
        if(active){setData(payload.marketNarratives);setFailed(false)}
      } catch {if(active)setFailed(true)}
    }
    void load();
    const timer=window.setInterval(load,300000);
    document.addEventListener('visibilitychange',load);
    return ()=>{active=false;controller.abort();clearInterval(timer);document.removeEventListener('visibilitychange',load)};
  },[router]);
  const topics = Array.from(new Set(rows.map(r=>r.topic)));
  const list=timeline(rows,official,data?.themes??[]).filter(item=>{
    if(tab==='Compare') return item.row && item.row.sources.length>1;
    if(tab==='World') return item.row && (!topic || item.row.topic===topic);
    return tab==='Latest'||item.type===tab;
  });
  return <section className={s.desk} aria-label="News feed">
    <nav className={s.filters} aria-label="News sections">{tabs.map(t=>
      <button key={t} aria-pressed={tab===t} onClick={()=>router.replace(t==='Latest'?'/news':'/news?section='+t.toLowerCase(),{scroll:false})}>{t}</button>)}</nav>
    {tab==='World' && <select aria-label="World topic" value={topic} onChange={e=>{setTopic(e.target.value);setLimit(12)}}>
      <option value="">All topics</option>{topics.map(t=><option key={t}>{t}</option>)}</select>}
    {tab==='Compare' && <p className={s.note}>Read multiple outlets on the same event. Some may share wire reporting.</p>}
    {(tab==='Latest'||tab==='Finance') && (failed||!data) && <p role="status">{failed?'Market updates are temporarily unavailable.':'Loading market reports…'}</p>}
    {(tab==='Latest'||tab==='Official') && !!official.missing.length && <p role="status">Unavailable · {official.missing.join(', ')}</p>}
    {tab==='Finance' ? data && <PulseNewsFeed themes={data.themes} status={data.status} section="all"/> :
      <>
        <div className={s.list}>{list.slice(0,limit).map(item=>item.row?
          <WorldReport key={item.url} row={item.row} compare={tab==="Compare"}/> :
          <article key={item.url}>
            <Photo src={item.image} url={item.url} lead={item===list[0]}/>
            <div className={s.copy}>
              <div className={s.label}>{item.type} · <time dateTime={new Date(item.date).toISOString()}>{new Date(item.date).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZone:'America/New_York'})} ET</time></div>
              <h3><a href={item.url} target="_blank" rel="noopener noreferrer">{item.title}</a></h3>
              <div className={s.links}><a href={item.url} target="_blank" rel="noopener noreferrer">{item.source} ↗</a></div>
              <StoryLens text={item.title} kind={item.type==='Official'?'release':'headline'}/>
            </div>
          </article>)}</div>
        {!list.length && <p>No matching reports available.</p>}
        {list.length>limit && <div className={s.filters}><button onClick={()=>setLimit(limit+12)}>Show more reports ↓</button></div>}
        {tab!=='Official' && <Credits/>}
      </>}
  </section>;
}
