import { Suspense } from 'react';
import { PortfolioDataProvider } from '@/components/PortfolioData';
import { RetirementWorkspace } from '@/components/RetirementWorkspace';
import { pageMetadata } from '@/lib/seo';
import '@/app/portfolio.css';
export const metadata = pageMetadata({ title: 'Retirement', description: 'Explore your retirement journey and build an investment mix.', path: '/retirement' });
export default function RetirementPage() {
  return <main className="portfolio-page producer-workspace-page retirement-producer-page">
    <header className="producer-page-hero">
      <div className="producer-page-dateline"><span>IQBulls Retirement · Your plan</span><span>Savings, timing and investment mix</span></div>
      <p className="producer-page-kicker">01 / Your retirement path</p>
      <h1>See whether your plan is on track.</h1>
      <div className="producer-page-thesis"><h2>What this shows</h2><p>Estimate how savings could grow, see whether they may support your target, and test how changes to contributions, timing or investments affect the result.</p></div>
    </header>
    <Suspense fallback={null}><PortfolioDataProvider><RetirementWorkspace /></PortfolioDataProvider></Suspense>
  </main>;
}
