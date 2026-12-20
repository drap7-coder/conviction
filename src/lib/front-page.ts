import type { Dispatch } from './world-desk';

// Split only at a sentence boundary. Preserve the original wording and attribution.
export function headlineParts(text: string) {
  for (const match of text.matchAll(/[.!?] (?=[A-Z0-9“])/g)) {
    const end = match.index + 1;
    const title = text.slice(0,end);
    if (title.length < 35 || /(?:\b[A-Z]|\b(?:Mr|Mrs|Ms|Dr|St|Gen|Jr|Sr|Inc|Sen|Gov|Rep|Prof|Co|Ltd|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec))\.$/.test(title)) continue;
    return { title, detail:text.slice(end+1) };
  }
  return { title:text, detail:'' };
}

export function frontStories(rows: Dispatch[]) {
  const choices: Dispatch[] = [];
  const seen = new Set<string>();
  const take = (row:Dispatch) => {
    if (choices.length === 7 || seen.has(row.text)) return;
    seen.add(row.text);
    choices.push(row);
  };
  const latest = rows.filter(row => row.day === rows[0]?.day);
  if (latest.length) take(latest.find(row => row.image) ?? latest[0]);
  for (const row of rows) {
    if (!choices.some(pick => pick.topic === row.topic)) take(row);
  }
  rows.forEach(take);
  return choices;
}
