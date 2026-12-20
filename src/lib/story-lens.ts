// Match visible English wording only. Neither publisher identity nor market moves set the label.
const critical = /\b(?:slash(?:es|ed|ing)?|slams?|botch(?:es|ed)?|reckless|disastrous|fiasco|debacle|devastating|meltdown|bloodbath|hammered|battered|nightmare|catastrophic|chaos|panicking|dumped|disappointing|alarming|under fire|in turmoil|crisis deepens|doomed|dismal|plummets?|stumbles?|ravaged|brutal|dire warning)\b/gi;
const favorable = /\b(?:boosts?|boosted|soars?|skyrockets?|triumph(?:s|ant)?|stellar|spectacular|remarkable|groundbreaking|breakthrough|game[- ]chang(?:er|ing)|blockbuster|thrives?|wins? big|shines?|resounding success|no[- ]brainer|incredible|unstoppable|must[- ]buy|hand over fist|promising|impressive|betting big|better idea|steals? [\w’']+ thunder)\b/gi;
const reporting = /\b(?:announc(?:e|es|ed)|reports?|reported|release[sd]?|publishe[sd]|plans?|proposes?|approves?|issues?|updates?|files?|raises?|raised|cuts?|holds?|adds?|rose|fell|rises?|falls?|increase[sd]?|decrease[sd]?|says?|said|states?|confirms?|signs?|launches?|meets?|votes?|opens?|closes?|invites?|rescind[sd]?|appoints?|agrees?|arrests?|deploys?|orders?|begins?|ends?|sells?|sold|buys?|bought|borrows?|exports?|gains?|recovered|declines?|records?|reached|according to)\b/gi;
const uncertain = /[?!“”"‘]|(?:^|\s)'\S+.*'|\b(?:not|never|no(?![- ]brainer)|without|denies|denied|may|might|could|should|would|rumou?rs?|allegedly|opinion|prediction|predicts?|forecasts?|will|why|how|expect|if)\b|n['’]t\b/i;

export type Framing = 'Critical' | 'Descriptive' | 'Favorable' | 'Unrated';
export type Reading = { label: Framing; cues: string[]; reason: string };

export function readFraming(text: string): Reading {
  const down = text.match(critical) ?? [];
  const up = text.match(favorable) ?? [];
  const plain = text.match(reporting) ?? [];
  const cues = [...new Set([...down, ...up])].slice(0, 4);
  if (text.trim().split(/\s+/).length < 4)
    return {label:'Unrated', cues, reason:'Too short to judge the tone.'};
  if (down.length && up.length)
    return {label:'Unrated', cues, reason:'This mixes praise and criticism.'};
  const qualifier = text.match(uncertain)?.[0];
  if (qualifier) {
    const reason = text.includes('?') ? 'A question can suggest a view without stating it.'
      : /[“”"‘']/.test(qualifier) && !/n['’]t/i.test(qualifier) ? 'Quoted words may reflect someone else’s view.'
      : 'This wording needs more context to judge the tone.';
    const words = /[a-z]/i.test(qualifier) ? [...cues, qualifier.trim()] : cues;
    return {label:'Unrated', cues: [...new Set(words)], reason};
  }
  if (down.length) return {label:'Critical', cues, reason:'The wording draws attention to a setback or criticism.'};
  if (up.length) return {label:'Favorable', cues, reason:'The wording emphasizes a gain or a positive outcome.'};
  if (plain.length) return {label:'Descriptive', cues:[...new Set(plain)].slice(0,3), reason:'The wording reports an action or names a source.'};
  return {label:'Unrated', cues:[], reason:'No clear tone stands out.'};
}
