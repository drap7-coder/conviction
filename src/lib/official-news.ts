import { parseRssXml, stripHtml } from './rss';

export const agencies = [
  { label: 'Federal Reserve', feed: 'https://www.federalreserve.gov/feeds/press_all.xml', path: '/newsevents/pressreleases/' },
  { label: 'SEC', feed: 'https://www.sec.gov/news/pressreleases.rss', path: '/newsroom/press-releases/' },
  { label: 'U.S. Energy Information Administration', feed: 'https://www.eia.gov/rss/todayinenergy.xml', path: '/todayinenergy/' },
] as const;

export function releases(xml: string, agency: typeof agencies[number], now: number) {
  const origin = new URL(agency.feed).origin;
  const seen = new Set<string>();
  return parseRssXml(xml).flatMap(item => {
    const url = URL.parse(item.link);
    const date = Date.parse(item.pubDate);
    const title = stripHtml(item.title);
    if (!url || url.origin !== origin || url.username || url.password || !url.pathname.startsWith(agency.path)
      || !title || !Number.isFinite(date) || date > now || now - date > 14 * 86400000) return [];
    url.hash = '';
    if (seen.has(url.href)) return [];
    seen.add(url.href);
    return [{ title, date, url: url.href, source: agency.label }];
  }).sort((a,b) => b.date - a.date).slice(0,2);
}

export async function officialNews(now = Date.now()) {
  const results = await Promise.all(agencies.map(async agency => {
    try {
      const response = await fetch(agency.feed, {
        headers: { 'User-Agent': 'IQBulls/1.0 (https://iqbulls.com/about)' },
        next: { revalidate: 1800 }, signal: AbortSignal.timeout(3500),
      });
      if (!response.ok) return null;
      const xml = await response.text();
      return /<item>/i.test(xml) ? releases(xml,agency,now) : null;
    } catch { return null; }
  }));
  return {
    items: results.flatMap(rows => rows ?? []).sort((a,b) => b.date - a.date),
    missing: agencies.filter((_,i) => results[i] === null).map(a => a.label),
  };
}
