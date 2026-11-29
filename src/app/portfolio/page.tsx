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
          <span>IQBulls Portfolio · Your investments</span>
          <span>Current value and risk</span>
        </div>
        <p className="producer-page-kicker">01 / Holdings, gains and risk</p>
        <h1><span className="sr-only">Portfolio: </span>Understand what you own.</h1>
        <div className="producer-page-thesis">
          <h2>What this shows</h2>
          <p>
            See what your investments are worth, how much they moved today,
            where too much money may be concentrated, and how your results
            compare with the broader market.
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
