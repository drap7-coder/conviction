const publishers = new Set((
  'reuters.com apnews.com bbc.com bbc.co.uk france24.com aljazeera.com aa.com.tr rferl.org dw.com ' +
  'theguardian.com cbc.ca abc.net.au npr.org nytimes.com washingtonpost.com wsj.com bloomberg.com ' +
  'cnn.com cnbc.com abcnews.go.com nbcnews.com cbsnews.com pbs.org politico.com ft.com ' +
  'un.org who.int nasa.gov noaa.gov usgs.gov nature.com science.org espn.com nhk.or.jp ' +
  'scmp.com timesofindia.indiatimes.com thehindu.com straitstimes.com euronews.com sky.com channelnewsasia.com kyivpost.com tbsnews.net ynetnews.com english.alarabiya.net'
).split(' '));

export type Dispatch = {
  image?: string;
  day: string;
  topic: string;
  text: string;
  page: string;
  sources: { host: string; url: string }[];
};

export function parseDay(raw: string, day: string, page: string): Dispatch[] {
  let topic = '';
  const results: Dispatch[] = [];
  for (const line of raw.replace(/<!--[\s\S]*?-->/g, '').split('\n')) {
    if (line.trim().startsWith("'''")) topic = '';
    const heading = /^'''([\w ,&-]+)'''/.exec(line.trim());
    if (heading) topic = heading[1];
    if (!topic || !line.startsWith('*')) continue;
    const sources = new Map<string, string>();
    const text = line.replace(/\[https:\/\/([^\s\]]+)[^\]]*\]/g, (_, path: string) => {
      const url = URL.parse('https://' + path);
      const host = url?.hostname.replace(/^www\./, '');
      if (url && host && publishers.has(host) && !url.username && !url.password && !url.port)
        sources.set(host, url.href);
      return '';
    }).replace(/^\*+/, '').replace(/\[\[(?:[^\]|]+\|)?([^\]|]+)\]\]/g, '$1')
      .replace(/'{2,}/g, '').replace(/\s+/g, ' ').trim();
    if (!sources.size || text.length < 40 || text.length > 480 || /[{}<>[\]]|https?:/.test(text)) continue;
    results.push({ day, page, topic, text, sources: Array.from(sources, ([host,url]) => ({host,url})) });
  }
  return results;
}

export function selectDispatches(rows: Dispatch[]) {
  const seen = new Set<string>();
  const topics = new Set<string>();
  const ordered: Dispatch[] = [];
  const first: Dispatch[] = [], rest: Dispatch[] = [];
  // Prefer wider coverage within a date, preserving contributor order on ties.
  const ranked = [...rows].sort((a,b) => b.day.localeCompare(a.day) || b.sources.length - a.sources.length);
  for (const row of ranked) {
    const keys = [row.text.toLowerCase(), ...row.sources.map(source => {
      const url = new URL(source.url);
      url.hash = '';
      for (const key of [...url.searchParams.keys()]) {
        if (/^(utm_|fbclid$|gclid$)/i.test(key)) url.searchParams.delete(key);
      }
      return url.href;
    })];
    if (keys.some(key => seen.has(key))) continue;
    keys.forEach(key => seen.add(key));
    if (first.length && first[0].day !== row.day) {
      ordered.push(...first, ...rest);
      first.length = rest.length = 0;
      topics.clear();
    }
    (topics.has(row.topic) ? rest : first).push(row);
    topics.add(row.topic);
  }
  return [...ordered, ...first, ...rest];
}

export async function worldDesk(now = Date.now()) {
  const days = await Promise.all([0,1,2].map(async offset => {
    const date = new Date(now - offset * 86400000);
    const day = date.toISOString().slice(0,10);
    const month = date.toLocaleString('en-US',{month:'long',timeZone:'UTC'});
    const page = 'Portal:Current_events/' + day.slice(0,4) + '_' + month + '_' + date.getUTCDate();
    try {
      const res = await fetch('https://en.wikipedia.org/w/api.php?action=parse&page=' + page + '&prop=wikitext&format=json', {
        headers: {'User-Agent':'IQBulls/1.0 (https://iqbulls.com/about)'},
        next: { revalidate: 900 }, signal: AbortSignal.timeout(3200)
      });
      if (!res.ok) return [];
      const raw = (await res.json()).parse?.wikitext?.['*'];
      return typeof raw === 'string' ? parseDay(raw,day,'https://en.wikipedia.org/wiki/' + page) : [];
    } catch { return []; }
  }));
  return selectDispatches(days.flat());
}
