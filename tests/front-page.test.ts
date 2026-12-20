import { expect, it } from 'vitest';
import { frontStories, headlineParts } from '@/lib/front-page';

it('keeps abbreviations, original wording and supporting sentences together', () => {
  const title = 'The committee met with delegates from the U.S. Congress in Washington.';
  const detail = 'A second meeting is scheduled for Friday.';
  expect(headlineParts(title+' '+detail)).toEqual({ title, detail });
  expect(headlineParts(title)).toEqual({ title, detail:'' });
});

it('only promotes pictures within the newest listing day, then varies topics', () => {
  const a = {day:'2026-12-18', topic:'Science', text:'A', page:'wiki', sources:[]};
  const b = {...a, text:'B', image:'b.jpg'};
  const c = {...b, text:'C', day:'2026-12-17', topic:'Health'};
  expect(frontStories([a,c])).toEqual([a,c]);
  expect(frontStories([a,b,c,a])).toEqual([b,c,a]);
  expect(frontStories([])).toEqual([]);
});
