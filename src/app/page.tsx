import { fetchStockQuotes } from '@/lib/market/quotes';
import { fetchMarketNarrativePulse } from '@/lib/market/market-narratives';
import { selectPulseHomeStories } from '@/lib/market/pulse-home';
import { primaryHeadline } from '@/lib/market/news-hero';
import { buildBrief, SYMBOLS } from '@/components/home/briefing';
import { ColdOpen } from '@/components/home/ColdOpen';
import { DecisionPreview } from '@/components/home/DecisionPreview';
import { GreenlightMeter } from '@/components/home/GreenlightMeter';
import { FrictionPanel } from '@/components/home/FrictionPanel';
import { PowerShifts } from '@/components/home/PowerShifts';
import { HomeHeadlines } from '@/components/home/HomeHeadlines';
import { ScenesToWatch } from '@/components/home/ScenesToWatch';
import { MembershipPitch } from '@/components/home/MembershipPitch';
import s from '@/components/home/Producer.module.css';
export const revalidate = 300;
export default async function HomePage() {
  const [quotes, news] = await Promise.allSettled([fetchStockQuotes(SYMBOLS), fetchMarketNarrativePulse(new Map())]);
  const now = new Date();
  const themes = news.status === 'fulfilled' ? selectPulseHomeStories(news.value.themes, now.getTime()).todaysBrief : [];
  const storyContext: Record<string, { topic: string; context: string }> = {
    'ai-compute': { topic: 'Technology and business spending', context: 'Watch for changes in company budgets, productivity plans and demand for computing power.' },
    'rates-fed': { topic: 'Interest rates and borrowing', context: 'This can affect loan costs, company valuations and how much consumers have left to spend.' },
    'energy-oil': { topic: 'Energy and operating costs', context: 'A sustained move can change travel, shipping and production expenses.' },
    'crypto-liquidity': { topic: 'Risk appetite', context: 'This offers one signal of how willing investors are to take risk.' },
    'trade-supply': { topic: 'Trade and supply chains', context: 'Look for direct effects on costs, availability and companies with global exposure.' },
    'consumer-demand': { topic: 'Consumer spending', context: 'This helps show whether households are gaining or losing room for optional purchases.' },
  };
  const stories = themes.flatMap(theme => {
    const headline = primaryHeadline(theme);
    if (!headline) return [];
    const copy = storyContext[theme.id] ?? { topic: theme.label, context: 'Read the source before connecting this story to a financial decision.' };
    return [{ ...headline, id: theme.id, ...copy }];
  }).slice(0, 3);
  const brief = buildBrief(quotes.status === 'fulfilled' ? quotes.value : [], stories, now);
  return <main className={`${s.page} home-producer-page`}><ColdOpen brief={brief} /><DecisionPreview brief={brief} /><GreenlightMeter brief={brief} /><FrictionPanel brief={brief} /><PowerShifts /><HomeHeadlines brief={brief} /><ScenesToWatch brief={brief} /><MembershipPitch /><footer className={s.footer}>These are planning prompts, not loan terms, project forecasts or investment recommendations. Market quotes may be delayed. Comparisons are shown only when the underlying quotes are recent and close enough in time to be meaningful. Older values remain labeled but are not used to draw conclusions. <a href="/pulse">Open the full market overview</a></footer></main>;
}
