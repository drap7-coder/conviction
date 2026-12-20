'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { StoryLens } from '@/components/StoryLens';
import type { Dispatch } from '@/lib/world-desk';
import s from './WorldDesk.module.css';

export function Photo({src,url,lead=false}:{src?:string|null;url:string;lead?:boolean}) {
  const [failed,setFailed] = useState('');
  if (!src || failed===src) return null;
  return <a className={s.photo} href={url} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
    <Image src={src} alt="" fill priority={lead} sizes={lead?'(max-width: 700px) 100vw, 575px':'(max-width: 700px) 100vw, 320px'}
      onError={()=>setFailed(src)} referrerPolicy="no-referrer" />
  </a>;
}

export function WorldReport({row,lead=false,compare=false}:{row:Dispatch;lead?:boolean;compare?:boolean}) {
  const [primary,...others] = row.sources;
  return <article>
    <Photo src={row.image} url={primary.url} lead={lead}/>
    <div className={s.copy}>
      <div className={s.label}>{row.topic} · <time dateTime={row.day}>{new Date(row.day).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})}</time></div>
      <h3><a href={primary.url} target="_blank" rel="noopener noreferrer">{row.text}</a></h3>
      <div className={s.links}>
        <a href={primary.url} target="_blank" rel="noopener noreferrer">{primary.host} ↗</a>
        {others.length>0 && <details open={compare}><summary>Compare {row.sources.length} sources</summary>
          {(compare ? others : row.sources).map(source=><a key={source.host} href={source.url} target="_blank" rel="noopener noreferrer">{source.host} ↗</a>)}
        </details>}
        <a href={row.page}>Original summary</a>
      </div>
      <StoryLens text={row.text} kind="summary" sources={row.sources.length}/>
    </div>
  </article>;
}

export function Credits() {
  return <footer className={s.note}>World summaries adapted from Wikipedia Current Events contributors under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
    <details><summary>How stories are selected</summary>
      We review three UTC dates of contributor listings and link to selected cited publishers. Dates are listing days, not exact publication times.
      The front page favors recent reports with publisher previews and a mix of topics. Outlets can share reporting. Original summaries link to revision histories.
    </details>
  </footer>;
}

export function WorldDesk({rows}:{rows:Dispatch[]}) {
  const chosen = new Set<string>();
  const picks:Dispatch[] = [];
  const take = (row?:Dispatch) => {
    if (!row || chosen.has(row.text)) return;
    chosen.add(row.text);
    picks.push(row);
  };
  take(rows.find(row=>row.day===rows[0]?.day && row.image) ?? rows[0]);

  for(const row of [...rows].sort((a,b)=>Number(!!b.image)-Number(!!a.image))) if(!picks.some(p=>p.topic===row.topic)) take(row);
  if (!picks.some(row=>row.image)) take(rows.find(row=>row.image));
  for (const row of rows) if (picks.filter(p=>p.topic===row.topic).length<2) take(row);
  rows.forEach(take);
  return <section className={s.desk} aria-label="World briefing">
    {!rows.length && <p>World reports are temporarily unavailable.</p>}
    <div className={s.front}>{picks.slice(0,3).map((row,i)=><WorldReport key={row.text} row={row} lead={!i}/>)}</div>
    {picks.length>3 && <><div className={s.head}><h2>In focus</h2></div>
      <div className={s.more}>{picks.slice(3,6).map(row=><WorldReport key={row.text} row={row}/>)}</div></>}
    <div className={s.head}><Link href="/news">Explore all coverage →</Link><Link href="/finance">Market brief →</Link></div>
    <Credits/>
  </section>;
}
