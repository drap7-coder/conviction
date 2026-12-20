'use client';

import { useState } from 'react';
import Image from 'next/image';
import { StoryLens } from '@/components/StoryLens';
import type { Dispatch } from '@/lib/world-desk';
import s from './WorldDesk.module.css';

export function Photo({src,url,lead=false,fallback}:{src?:string|null;url:string;lead?:boolean;fallback?:string}) {
  const [failed,setFailed] = useState('');
  const image = src && failed !== src ? src : fallback;
  if (!image) return null;
  return <a className={s.photo} href={url} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden="true">
    <Image src={image} unoptimized={image===fallback} alt="" fill priority={lead} sizes={lead?'(max-width: 700px) 100vw, 575px':'(max-width: 700px) 100vw, 320px'}
      onError={()=>{ if (image===src) setFailed(image); }} referrerPolicy="no-referrer" />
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
      The front page favors recent reports with publisher previews and a mix of topics. The globe illustration uses <a href="https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/">Natural Earth</a> land outlines. Outlets can share reporting. Original summaries link to revision histories.
    </details>
  </footer>;
}
