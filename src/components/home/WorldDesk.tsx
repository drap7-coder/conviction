'use client';

import { StoryLens } from "@/components/StoryLens";
import { useState } from 'react';
import Link from 'next/link';
import type { Dispatch } from '@/lib/world-desk';
import s from './WorldDesk.module.css';

const connections = [
  [/\b(crude|oil prices|OPEC|oil exports)\b/i, 'USO', 'Are oil futures moving alongside the news?'],
  [/\b(interest rates?|Federal Reserve|inflation)\b/i, 'TLT', 'How are longer-term Treasury bonds trading?'],
  [/\b(semiconductors?|chipmakers?|computer chips)\b/i, 'SMH', 'How are chipmakers trading as a group?'],
  [/\b(airlines?|air travel|flight cancellations)\b/i, 'JETS', 'How are airline stocks trading?'],
] as const;

function Report({ row }: { row: Dispatch }) {
  const match = connections.find(([pattern]) => pattern.test(row.text));
  return <article>
    <div className={s.label}>{row.topic} · <time dateTime={row.day}>{new Date(row.day).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})}</time></div>
    <h3><a href={row.sources[0].url} target="_blank" rel="noopener noreferrer">{row.text}</a></h3>
    <StoryLens text={row.text} kind="summary" sources={row.sources.length} ticker={match?.[1]} />
    <div className={s.links}>
      {row.sources.length > 1 ? 'Compare coverage' : 'Read at'}
      {row.sources.map(source => <a key={source.host} href={source.url} target="_blank" rel="noopener noreferrer">{source.host} ↗</a>)}
      <a href={row.page}>Original summary</a>
    </div>
    {match && <p className={s.lens}>{match[2]} <Link href={'/companies/' + match[1]}>{match[1]} →</Link></p>}
  </article>;
}

export function WorldDesk({rows, compact = false}: { rows: Dispatch[]; compact?: boolean }) {
  const [topic,setTopic] = useState('');
  const [expanded,setExpanded] = useState(false);
  const topics = Array.from(new Set(rows.map(row => row.topic)));
  const active = topics.includes(topic) ? topic : '';
  const filtered = rows.filter(row => !active || row.topic === active);
  const list = compact ? rows.slice(0,3) : expanded ? filtered : filtered.slice(0,6);
  if (!rows.length) return <p className={s.note}>World coverage is temporarily unavailable. <a href="https://en.wikipedia.org/wiki/Portal:Current_events">Browse Current Events ↗</a></p>;
  return <section className={s.desk} aria-label="World briefing">
    <div className={s.head}><h2>Across the world</h2>
      <div className={s.links}>{!compact && <a href="#official">Official releases ↓</a>}<a href="#wall-street">Wall Street ↓</a>{compact && <Link href="/news">All news →</Link>}</div>
    </div>
    {!compact && <div className={s.filters}>{['',...topics].map(t =>
      <button key={t} aria-pressed={active===t} onClick={()=>{setTopic(t); setExpanded(false);}}>{t || 'All reports'}</button>)}</div>}
    <div className={compact ? s.front : s.list}>{list.map(row => <Report row={row} key={row.sources[0].url} />)}</div>
    {!compact && filtered.length > 6 && <div className={s.filters}>
      <button aria-expanded={expanded} onClick={()=>setExpanded(!expanded)}>
        {expanded ? 'Show fewer reports' : `Show ${filtered.length - 6} more reports`}
      </button>
    </div>}
    <div className={s.note}>Summaries adapted from Wikipedia Current Events contributors under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
      <details><summary>How we select stories</summary>
        We review the latest three UTC calendar dates automatically, showing newer dates first and one item per topic before repeats within each date. Dates refer to the event listing.
        We link to selected outlets cited by contributors. Outlets can share a wire report. Multiple links do not establish independent verification.
        Market questions are from IQBulls and imply no causal connection. For updates or corrections, follow the original summary and its revision history.
      </details>
    </div>
  </section>;
}
