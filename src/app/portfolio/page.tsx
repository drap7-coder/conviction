import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Suspense } from "react";
import Portfolio from "@/components/Portfolio";
import { PortfolioDataProvider } from "@/components/PortfolioData";
import { pageMetadata } from "@/lib/seo";
import "@/app/portfolio.css";
import "@/app/watchlist.css";
import "@/app/manage/manage.css";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string | string[]; view?: string | string[] }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const mode = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  const view = Array.isArray(params.view) ? params.view[0] : params.view;
  const isWatchlist = view === "watchlist" && mode !== "study";


  return pageMetadata({
    title: isWatchlist ? "Watchlist" : "Portfolio",
    description: isWatchlist
      ? "Follow the tickers that matter with today’s dollar and percent moves — open any name for quote, chart, and context."
      : "See today’s P&L, sector mix, and concentration on your live book — then switch to Watchlist or Study templates without leaving Portfolio.",
    path: isWatchlist ? "/portfolio?view=watchlist" : "/portfolio",
    index: mode !== "study",
  });
}

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<{ view?: string | string[] }> }) {
  const params = await searchParams;
  const view = Array.isArray(params.view) ? params.view[0] : params.view;
  if (view === "retirement") redirect("/retirement");
  return (
    <main className="portfolio-page producer-workspace-page portfolio-producer-page">
      <header className="producer-page-hero">
        <div className="producer-page-dateline">
          <span>IQBulls Portfolio · Capital Edition</span>
          <span>Your live book</span>
        </div>
        <p className="producer-page-kicker">01 / Position and exposure</p>
        <h1><span className="sr-only">Portfolio: </span>Know what your capital is doing.</h1>
        <div className="producer-page-thesis">
          <h2>The mandate</h2>
          <p>
            Read today&apos;s P&amp;L in context, find the concentration that can
            change the outcome, and keep every holding tied to a deliberate
            role.
          </p>
        </div>
      </header>
      <Suspense fallback={null}>
        <PortfolioDataProvider>
          <Portfolio />
        </PortfolioDataProvider>
      </Suspense>
    </main>
  );
}
