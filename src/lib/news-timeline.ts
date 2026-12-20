import type { Dispatch } from './world-desk';
import type { officialNews } from './official-news';
import type { MarketNarrativeTheme } from './market/market-narratives';

export type Official = Awaited<ReturnType<typeof officialNews>>;
type Entry = {date:number; title:string; url:string; source:string; image?:string|null; type:'World'|'Finance'|'Official'; row?:Dispatch};

export function timeline(rows:Dispatch[], official:Official, themes:Pick<MarketNarrativeTheme,'headline'|'headlines'|'label'>[]) {
  const stories:Entry[] = rows.map(row=>({date:Date.parse(row.day), title:row.text,url:row.sources[0].url,source:row.sources[0].host,type:'World',row}));
  for (const item of official.items) stories.push({...item,type:'Official'});
  for(const theme of themes) for(const story of theme.headline ? [theme.headline,...theme.headlines] : theme.headlines) {
    if (!story.url || !/^https?:\/\//i.test(story.url)) continue;
    stories.push({title:story.title,url:story.url,date:Date.parse(story.date),image:story.imageUrl,source:story.publisher || theme.label,type:'Finance'});
  }
  const seen = new Set<string>();
  return stories.filter(item=>Number.isFinite(item.date)).sort((a,b)=>b.date-a.date).filter(item=>{
    const title=item.title.trim().toLowerCase();
    if(!title || seen.has(title) || seen.has(item.url)) return false;
    seen.add(title);
    seen.add(item.url);
    return true;
  });
}

// World listings have a UTC day but no publication time. Interleave them
// within that date, preserving exact timestamp order for all timed stories.
export function mixByDay(items:Entry[]) {
  const days = new Map<number,Entry[]>();
  for (const item of items) {
    const day = Math.floor(item.date / 86400000);
    if (!days.has(day)) days.set(day,[]);
    days.get(day)!.push(item);
  }
  return [...days.values()].flatMap(group=>{
    const timed = group.filter(item=>item.type!=="World");
    group.filter(item=>item.type==="World").forEach((item,i)=>timed.splice(2+3*i,0,item));
    return timed;
  });
}
