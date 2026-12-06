import { fetchStockQuotes } from '@/lib/market/quotes';
import { fetchMarketNarrativePulse } from '@/lib/market/market-narratives';
import { selectPulseHomeStories } from '@/lib/market/pulse-home';
import { pickHeroHeadline, pickHomepageHeadline, usableHeadlineImage } from '@/lib/market/news-hero';
import { HOME_EDITORIAL_THEMES } from '@/lib/market/home-editorial';
import { buildBrief, SYMBOLS } from '@/components/home/briefing';
import { ColdOpen } from '@/components/home/ColdOpen';
import { GreenlightMeter } from '@/components/home/GreenlightMeter';
import { HomeHeadlines } from '@/components/home/HomeHeadlines';
import s from '@/components/home/Producer.module.css';
export const revalidate = 300;
export default async function HomePage() {
  const [quotes, news] = await Promise.allSettled([fetchStockQuotes(SYMBOLS), fetchMarketNarrativePulse(new Map())]);
  const now = new Date();
  const themes = news.status === 'fulfilled' ? selectPulseHomeStories(news.value.themes, now.getTime()).todaysBrief : [];
  const stories = themes.flatMap((theme, index) => {
    const homepageHeadline = pickHomepageHeadline(theme);
    const picturedHeadline = index === 0 ? pickHeroHeadline(theme, now.getTime()) : null;
    const headline = usableHeadlineImage(homepageHeadline?.imageUrl)
      ? homepageHeadline
      : usableHeadlineImage(picturedHeadline?.imageUrl)
        ? picturedHeadline
        : homepageHeadline;
    if (!headline) return [];
    const copy = HOME_EDITORIAL_THEMES[theme.id] ?? { label: theme.label, why: 'Read the source before connecting this story to an investment decision.', trigger: 'Watch for confirmation in company guidance or market prices.' };
    return [{ ...headline, id: theme.id, topic: copy.label, context: copy.why, trigger: copy.trigger }];
  }).slice(0, 3);
  const brief = buildBrief(quotes.status === 'fulfilled' ? quotes.value : [], stories, now);
  return <main className={`${s.page} home-producer-page`}><ColdOpen brief={brief} /><GreenlightMeter brief={brief} /><HomeHeadlines brief={brief} /><footer className={s.footer}>Market data may be delayed. ETF moves are used as simple market proxies, not investment recommendations. Read the linked reporting and consider your own goals, time horizon and risk tolerance. <a href="/pulse">Review the underlying market data</a></footer></main>;
}
