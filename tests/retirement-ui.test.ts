import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const source = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

describe('retirement planning experience', () => {
  it('frames the default as a sample and makes the tradeoffs actionable', () => {
    const planner = source('src/components/RetirementPlanner.tsx');

    expect(planner).toContain('Sample baseline');
    expect(planner).toContain('You have several ways to close the gap.');
    expect(planner).toContain('Show every year');
    expect(planner).toContain('Use my tracked holdings');
  });

  it('connects asset mixes to the planning assumptions', () => {
    const allocation = source('src/components/AllocationBuilder.tsx');
    const workspace = source('src/components/RetirementWorkspace.tsx');

    expect(allocation).toContain('Use these assumptions in my plan');
    expect(allocation).toContain('onUseReturns');
    expect(allocation).toContain('before inflation');
    expect(workspace).toContain('...current, preReturn:String(pre), postReturn:String(post)');
    expect(workspace).not.toContain('key={');
    expect(workspace).toContain('suggestedReturns');
  });
});
