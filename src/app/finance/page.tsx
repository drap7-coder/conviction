import { Edition } from '@/components/home/Edition';
import { pageMetadata } from '@/lib/seo';
import { Membership } from '@/components/home/Daily';
import { fetchStockQuotes } from '@/lib/market/quotes';
import { fetchMarketNarrativePulse } from '@/lib/market/market-narratives';
import { selectPulseHomeStories } from '@/lib/market/pulse-home';
import { pickHomepageHeadline } from '@/lib/market/news-hero';
import { HOME_EDITORIAL_THEMES } from '@/lib/market/home-editorial';
import { buildBrief, SYMBOLS } from '@/components/home/briefing';
import { ColdOpen } from '@/components/home/ColdOpen';
import { HomeHeadlines } from '@/components/home/HomeHeadlines';
import s from '@/components/home/Producer.module.css';
export const metadata = pageMetadata({ title:'Finance', path:'/finance', description:'Market news, interactive quotes and your personal stock briefing.' });
export const revalidate = 300;
export default async function HomePage() {
  const [quotes, news] = await Promise.allSettled([fetchStockQuotes(SYMBOLS), fetchMarketNarrativePulse(new Map())]);
  const now = new Date();
  const edition = selectPulseHomeStories(news.status === 'fulfilled' ? news.value.themes : [], now.getTime());
  const themes = edition.worthUnderstanding ? [...edition.todaysBrief, edition.worthUnderstanding] : edition.todaysBrief;
  const seen = new Set<string>();
  const stories = themes.flatMap(theme => {
    const headline = pickHomepageHeadline(theme);
    if (!headline?.url || !Number.isFinite(Date.parse(headline.date))) return [];
    const key = headline.title.trim().toLowerCase();
    if (seen.has(key) || seen.has(headline.url)) return [];
    seen.add(key);
    seen.add(headline.url);
    const copy = HOME_EDITORIAL_THEMES[theme.id] ?? { label: theme.label, why: 'Read the source before connecting this story to an investment decision.', trigger: 'Watch for confirmation in company guidance or market prices.' };
    return [{ ...headline, id: theme.id, topic: copy.label, context: copy.why, trigger: copy.trigger }];
  });
  const brief = buildBrief(quotes.status === 'fulfilled' ? quotes.value : [], stories, now);
  const history = Object.fromEntries(quotes.status === 'fulfilled' ? quotes.value.map(q => [q.ticker, q.sparkline]) : []);
  return (
    <main className={`${s.page} home-producer-page`}>
      <Edition finance />
      <ColdOpen brief={brief} history={history} />
      <HomeHeadlines brief={brief} />
      <details><summary>Help shape IQBulls+</summary><Membership /></details>
      <footer className={s.footer}>ETF moves approximate broader markets. This briefing is for information only.</footer>
    </main>
  );
}
