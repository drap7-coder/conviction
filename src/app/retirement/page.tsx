import { Suspense } from 'react';
import { PortfolioDataProvider } from '@/components/PortfolioData';
import { RetirementWorkspace } from '@/components/RetirementWorkspace';
import { pageMetadata } from '@/lib/seo';
import '@/app/portfolio.css';
export const metadata = pageMetadata({ title: 'Retirement', description: 'Explore your retirement journey and build an investment mix.', path: '/retirement' });
export default function RetirementPage() {
  return <main className="portfolio-page producer-workspace-page retirement-producer-page">
    <header className="producer-page-hero">
      <div className="producer-page-dateline"><span>IQBulls Retirement · Long-Horizon Edition</span><span>Your future balance sheet</span></div>
      <p className="producer-page-kicker">01 / The long view</p>
      <h1>Build the ending you want.</h1>
      <div className="producer-page-thesis"><h2>The objective</h2><p>Turn a distant target into a working plan—then stress the savings rate, timeline and asset mix before the market does it for you.</p></div>
    </header>
    <Suspense fallback={null}><PortfolioDataProvider><RetirementWorkspace /></PortfolioDataProvider></Suspense>
  </main>;
}
