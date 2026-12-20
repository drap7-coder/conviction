import type { BriefStory } from './daily-brief';

export type Reading = { seen: string[]; read: string[] };
export const emptyReading: Reading = { seen: [], read: [] };
export const readingKey = 'iqbulls-brief-history-v1';

// Store only bounded local story identifiers, never account or portfolio data.
export function storyId({event}:BriefStory) {
  // Feed positions can change on refresh. Key by the normalized title instead.
  let key = 0;
  for (const c of event.title.trim().toLowerCase()) key = (Math.imul(key,31) + c.charCodeAt(0)) >>> 0;
  return key.toString(36);
}
export function parseReading(raw: string | null): Reading {
  try {
    const data = JSON.parse(raw ?? 'null');
    const ids = (items:unknown) => Array.isArray(items)
      ? items.filter((v):v is string=>typeof v==='string').slice(-100) : [];
    return {seen:ids(data.seen),read:ids(data.read)};
  } catch { return emptyReading; }
}
export function remember(ids:string[], next:string[]) {
  return [...new Set([...ids,...next])].slice(-100);
}
