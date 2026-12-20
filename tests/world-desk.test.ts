import { describe, expect, it } from 'vitest';
import { parseDay, selectDispatches } from '@/lib/world-desk';

const parse = (line: string) => parseDay("'''Science'''\n* " + line, '2026-12-19', 'https://en.wikipedia.org/');
const title = 'Researchers publish an updated [[space science|space]] report after review.';
const report = title + ' [https://www.reuters.com/story (Reuters)]';

describe('world desk', () => {
  it('requires a cited, supported publisher and clean text', () => {
    expect(parse(title)).toEqual([]);
    expect(parse(title + ' [https://reuters.com.example.org/a]')).toEqual([]);
    expect(parse(title + ' [https://reuters.com@evil.example/a]')).toEqual([]);
    expect(parse('{{template}}' + report)).toEqual([]);
    expect(selectDispatches([])).toEqual([]);
  });
  it('groups distinct outlets and removes repeated coverage', () => {
    const rows = parse(report + ' [https://apnews.com/story] [https://apnews.com/story]');
    expect(rows[0].text).toContain('space report');
    expect(rows[0].sources.map(s => s.host)).toEqual(['reuters.com','apnews.com']);
    expect(selectDispatches([...parse(report), ...rows])).toEqual(rows);
  });
  it('gives other topics space before repeating one', () => {
    const rows = ['one','two','three'].map(id => parse(id + report.replace('/story','/'+id))[0]);
    rows[2].topic = 'Sports';
    expect(selectDispatches(rows)).toEqual([rows[0],rows[2],rows[1]]);
  });
});

it('retains article IDs, ignores campaign tags and keeps older topics below new reports', () => {
  const rows = ['1','2','2&utm_source=share','3'].map(id => parse(id+' '+ title+' [https://www.channelnewsasia.com/story?id='+id+']')[0]);
  rows[3].day = '2026-12-18';
  rows[3].topic = 'Business';
  expect(selectDispatches(rows)).toEqual([rows[0], rows[1], rows[3]]);
});
