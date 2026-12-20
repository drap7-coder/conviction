import { useEffect, useRef, useState } from 'react';
import { recordMorning, recordBriefDay, trackProductEvent } from '@/lib/product-analytics';
import { emptyReading, parseReading, readingKey, remember, storyId } from '@/lib/watchlist/reading';
import type { BriefStory } from '@/lib/watchlist/daily-brief';

export function useBriefReading(stories:BriefStory[] | undefined, lead: string) {
  const [previous, setPrevious] = useState(emptyReading);
  const [read,setRead] = useState<string[]>([]);
  const [localOnly,setLocalOnly] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const counted = useRef(false);
  useEffect(()=>{
    let lastVisit = 0;
    function resume() {
      if (document.hidden || Date.now() - lastVisit < 15 * 60_000) return;
      lastVisit = Date.now();
      try {
        const prior = parseReading(localStorage.getItem(readingKey));
        setPrevious(prior);
        setRead(prior.read);
      } catch { setLocalOnly(true); }
    }
    resume();
    document.addEventListener("visibilitychange",resume);
    return () => document.removeEventListener("visibilitychange",resume);
  },[]);
  useEffect(()=>{
    if (!list.current || !stories?.length) return;
    const timers = new Map<Element,number>();
    function clear(node:Element) {
      window.clearTimeout(timers.get(node));
      timers.delete(node);
    }
    const observer = new IntersectionObserver(entries=>{
      for (const entry of entries) {
        const node = entry.target;
        clear(node);
        if (!entry.isIntersecting || entry.intersectionRatio < .25 || document.hidden) continue;
        timers.set(node,window.setTimeout(()=>{
          if (document.hidden) return;
          recordMorning();
          if (!counted.current) {
            counted.current = true;
            trackProductEvent('daily_brief_viewed');
            recordBriefDay();
          }
          try {
            const prior = parseReading(localStorage.getItem(readingKey));
            const seen = remember(prior.seen,[node.getAttribute('data-report')!]);
            localStorage.setItem(readingKey,JSON.stringify({...prior,seen}));
          } catch {setLocalOnly(true)}
        },1500));
      }
    },{threshold:.25});
    const nodes = Array.from(list.current.querySelectorAll('[data-report]'));
    function observe() {
      observer.disconnect();
      timers.forEach((_,node)=>clear(node));
      if (!document.hidden) nodes.forEach(node=>observer.observe(node));
    }
    observe();
    document.addEventListener('visibilitychange',observe);
    return ()=>{observer.disconnect();timers.forEach((_,node)=>clear(node));document.removeEventListener('visibilitychange',observe)};
  },[stories,lead,previous]);

  function toggle(id:string) {
    if (!read.includes(id)) recordMorning(true);
    const next = read.includes(id) ? read.filter(item=>item!==id) : remember(read,[id]);
    setRead(next);
    try {
      const prior = parseReading(localStorage.getItem(readingKey));
      localStorage.setItem(readingKey,JSON.stringify({read:next,seen:remember(prior.seen,[id])}));
    } catch {setLocalOnly(true)}
  }
  const fresh = (story: BriefStory) => !previous.seen.includes(storyId(story));
  const ordered = [...(stories ?? [])].sort((a,b)=>Number(fresh(b))-Number(fresh(a)) || Number(b.ticker === lead)-Number(a.ticker === lead)).slice(0,3);
  return { list, read, toggle, ordered, fresh, returning:previous.seen.length>0, localOnly };
}
