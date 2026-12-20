import { worldDesk } from '@/lib/world-desk';
import { WorldDesk } from '@/components/home/WorldDesk';
import MarketReports from './MarketReports';

export const revalidate = 900;

export default async function NewsPage() {
  return <main className="markets-page news-page producer-workspace-page news-producer-page">
    <header className="edition-mast"><h1><span className="sr-only">IQBulls </span>News</h1></header>
    <WorldDesk rows={await worldDesk()} />
    <MarketReports />
  </main>;
}
