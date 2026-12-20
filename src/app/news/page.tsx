import { Suspense } from "react";
import { OfficialNews } from "./OfficialNews";
import { worldDesk } from '@/lib/world-desk';
import { WorldDesk } from '@/components/home/WorldDesk';
import MarketReports from './MarketReports';

export const revalidate = 900;

async function WorldReports() {
  return <WorldDesk rows={await worldDesk()} />;
}

export default function NewsPage() {
  return <main className="markets-page news-page producer-workspace-page news-producer-page">
    <header className="edition-mast"><h1><span className="sr-only">IQBulls </span>News</h1></header>
    <Suspense fallback={<p>Loading world reports…</p>}><WorldReports /></Suspense>
    <Suspense fallback={<p id="official">Loading official releases…</p>}><OfficialNews /></Suspense>
    <MarketReports />
  </main>;
}
