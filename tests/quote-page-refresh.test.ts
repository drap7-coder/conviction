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
    expect(page).toContain('Quote · chart · what matters');
  });
});
