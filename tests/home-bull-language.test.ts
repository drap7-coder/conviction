import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const source = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

describe('IQBulls design language', () => {
  it('has a single market explorer and one lead summary', () => {
    const lead = source('src/components/home/ColdOpen.tsx');
    expect(lead.match(/<MarketScout/g)).toHaveLength(1);
    expect(lead.match(/brief.summary/g)).toHaveLength(1);
    expect(lead).not.toContain('Bull stance');
  });

  it('adds directional accents without replacing the editorial hierarchy', () => {
    const scout = source('src/components/home/MarketScout.tsx');
    const styles = source('src/components/home/Producer.module.css');

    expect(scout).toContain("aria-pressed");
    expect(styles).toContain('.kicker::before');
  });
});
