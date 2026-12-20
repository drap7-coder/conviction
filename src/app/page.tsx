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
export const revalidate = 300;
export default async function HomePage() {
  const [quotes, news] = await Promise.allSettled([fetchStockQuotes(SYMBOLS), fetchMarketNarrativePulse(new Map())]);
  const now = new Date();
  const themes = news.status === 'fulfilled' ? selectPulseHomeStories(news.value.themes, now.getTime()).todaysBrief : [];
  const stories = themes.flatMap(theme => {
    const headline = pickHomepageHeadline(theme);
    if (!headline) return [];
    const copy = HOME_EDITORIAL_THEMES[theme.id] ?? { label: theme.label, why: 'Read the source before connecting this story to an investment decision.', trigger: 'Watch for confirmation in company guidance or market prices.' };
    return [{ ...headline, id: theme.id, topic: copy.label, context: copy.why, trigger: copy.trigger }];
  }).slice(0, 3);
  const brief = buildBrief(quotes.status === 'fulfilled' ? quotes.value : [], stories, now);
  const history = Object.fromEntries(quotes.status === 'fulfilled' ? quotes.value.map(q => [q.ticker, q.sparkline]) : []);
  return (
    <main className={`${s.page} home-producer-page`}>
      <ColdOpen brief={brief} history={history} />
      <HomeHeadlines brief={brief} />
      <Membership />
      <footer className={s.footer}>ETF moves approximate broader markets. This briefing is for information only.</footer>
    </main>
  );
}
