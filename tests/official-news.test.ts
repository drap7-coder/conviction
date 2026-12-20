import { afterEach, describe, expect, it, vi } from 'vitest';
import { agencies, officialNews, releases } from '@/lib/official-news';

const now = Date.UTC(2026,11,20);
const item = (url:string, age=1) => `<item><title>Rates &amp; policy</title><link><![CDATA[${url}]]></link><pubDate>${new Date(now - age * 86400000).toUTCString()}</pubDate></item>`;
const fed = 'https://www.federalreserve.gov/newsevents/pressreleases/';
afterEach(() => vi.unstubAllGlobals());

describe('official releases', () => {
  it('keeps only two latest distinct, dated, on-site releases', () => {
    const xml = item(fed+'old',15) + item(fed+'future',-1) + item(fed+'third',5)
      + item(fed+'first') + item(fed+'first#top') + item(fed+'second',2)
      + item('https://www.federalreserve.gov.example.org/newsevents/pressreleases/report',0)
      + item('https://www.federalreserve.gov/other',0);
    const rows = releases(xml,agencies[0],now);
    expect(rows.map(r => r.url)).toEqual([fed+'first',fed+'second']);
    expect(rows[0].title).toBe('Rates & policy');
  });

  it('keeps working sources visible if others time out or return HTML', async () => {
    const fetch = vi.fn().mockRejectedValueOnce(new Error('timeout'))
      .mockResolvedValueOnce(new Response('<html>unavailable</html>'))
      .mockResolvedValueOnce(new Response(item('https://www.eia.gov/todayinenergy/detail.php?id=123')));
    vi.stubGlobal('fetch',fetch);
    const result = await officialNews(now);
    expect(result.missing).toEqual(['Federal Reserve','SEC']);
    expect(result.items).toHaveLength(1);
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(fetch.mock.calls.every(([,opts])=>opts.next.revalidate===1800)).toBe(true);
  });
});
