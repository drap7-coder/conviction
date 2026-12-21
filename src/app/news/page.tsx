import { Suspense } from 'react';
import { worldDesk } from '@/lib/world-desk';
import { withPhotos } from '@/lib/edition-photos';
import { officialNews } from '@/lib/official-news';
import MarketReports from './MarketReports';
import s from '@/components/home/WorldDesk.module.css';

export const revalidate = 900;

async function Reports() {
  const [rows,official] = await Promise.all([worldDesk().then(withPhotos),officialNews()]);
  return <MarketReports rows={rows} official={official}/>;
}

export default function NewsPage() {
  return <main className={`markets-page news-page producer-workspace-page news-producer-page ${s.page}`}>
    <header className={s.mast}><h1><span className="sr-only">IQBulls </span>News Explorer</h1></header>
    <Suspense fallback={<p role="status">Loading the latest reports…</p>}><Reports/></Suspense>
  </main>;
}
