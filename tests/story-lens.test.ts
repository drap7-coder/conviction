import { describe, it, expect } from 'vitest';
import { readFraming } from '@/lib/story-lens';

describe('Story Lens', () => {
  it.each([
    ['Manufacturer slashes 500 jobs despite hiring plans', 'Critical', 'slashes'],
    ['Manufacturer plans 500 job cuts and 300 new positions', 'Descriptive', 'plans'],
    ['Manufacturer boosts local hiring with 300 new jobs', 'Favorable', 'boosts'],
    ['A No-Brainer Buy for Investors', 'Favorable', 'No-Brainer'],
    ['Shares fell by 10% on Friday', 'Descriptive', 'fell'],
    ['Shares rose by 10% on Friday', 'Descriptive', 'rose'],
    ['A new deal boosts hiring but slashes investment', 'Unrated', 'slashes'],
    ['Company denies reports of a disastrous launch', 'Unrated', 'denies'],
    ['The CEO calls results “stellar”', 'Unrated', 'stellar'],
    ['Could banks cut interest rates?', 'Unrated', 'Could'],
  ])('%s', (text, label, cue) => {
    const result = readFraming(text);
    expect(result.label).toBe(label);
    expect(result.cues).toContain(cue);
    for (const word of result.cues) expect(text).toContain(word);
  });
  it.each(['', 'Banks soar', 'A closer look at Wall Street', 'Military tanks and rockets near border'])('withholds a label for %s', text => {
    expect(readFraming(text).label).toBe('Unrated');
  });
});
