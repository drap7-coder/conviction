import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const source = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

describe('quote page refresh', () => {
  it('shows the server quote immediately and joins shared market refreshes', () => {
    const quoteCard = source('src/app/components/CompanyQuoteCard.tsx');

    expect(quoteCard).toContain('useState(initialQuote === null)');
    expect(quoteCard).toContain('subscribeMarketData');
    expect(quoteCard).toContain('subscription.unsubscribe()');
  });

  it('does not present stale provider data as a live session', () => {
    const quoteCard = source('src/app/components/CompanyQuoteCard.tsx');

    expect(quoteCard).toContain('quoteIsStale');
    expect(quoteCard).toContain('Latest available');
  });

  it('uses one page-level heading and the updated quote framing', () => {
    const quoteCard = source('src/app/components/CompanyQuoteCard.tsx');
    const page = source('src/app/companies/[ticker]/page.tsx');

    expect(quoteCard).toContain('<h2 className="company-quote-ticker">');
    expect(page).toContain('<h1>{companyName}</h1>');
    const chart = source('src/app/components/PriceTrendCard.tsx');
    expect(chart).toContain('className="quote-probe"');
    expect(chart).toContain('Period low');
    expect(chart).toContain('Period high');
    expect(chart).toContain('aria-pressed={averages}');
  });

  it('keeps global search controls readable on every dark page', () => {
    const surface = source('src/app/dark-surface.css');
    const theme = source('src/app/restrained-theme.css');

    expect(surface).toContain('--search-input-text: #f4f6f8');
    expect(theme).toContain('.ask-iqbulls-form input, .ask-iqbulls-followup input');
    expect(theme).toContain('background: var(--search-input-bg) !important');
    expect(theme).toContain('-webkit-text-fill-color: var(--search-input-text)');
  });

  it('links directly to personal views from the market explorer', () => {
    const scout = source('src/components/home/MarketScout.tsx');
    expect(scout).toContain('href="/portfolio"');
    expect(scout).toContain('href="/portfolio?view=watchlist"');
  });
});
