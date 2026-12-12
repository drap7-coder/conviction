import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const source = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8');

describe('IQBulls design language', () => {
  it('uses the bull as a plainspoken editorial guide', () => {
    expect(source('src/components/home/ColdOpen.tsx')).toContain('Bull stance');
    expect(source('src/components/home/GreenlightMeter.tsx')).toContain("Bull&apos;s Take");
  });

  it('adds directional and voxel accents without replacing the editorial hierarchy', () => {
    const coldOpen = source('src/components/home/ColdOpen.tsx');
    const styles = source('src/components/home/Producer.module.css');

    expect(coldOpen).toContain("item.move > 0 ? '▲'");
    expect(styles).toContain('.pixelBull');
    expect(styles).toContain('.kicker::before');
  });
});
