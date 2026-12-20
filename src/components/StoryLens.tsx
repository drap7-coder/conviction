import { readFraming } from '@/lib/story-lens';
import s from './StoryLens.module.css';

type Props = {
  text: string;
  kind?: 'headline' | 'summary' | 'release';
  sources?: number;
  ticker?: string;
};

export function StoryLens({ text, kind = 'headline', sources = 1, ticker }: Props) {
  const {label, cues, reason} = readFraming(text);
  const evidence = kind === 'release' ? 'Official announcement from the issuing agency.'
    : kind === 'summary' ? `${sources} cited ${sources === 1 ? 'outlet' : 'outlets'} in the linked summary. Outlets may share reporting.`
    : sources ? 'One linked report. Independent confirmation has not been checked.' : 'No source link on this card.';
  return <details className={s.lens} data-framing={label}>
    <summary className={s.toggle}>
      <span className={s.name}>Story Lens</span>
      <span className={s.track} aria-hidden="true" />
      <span className={s.label}>{label}</span>
      <span className={s.arrow} aria-hidden="true" />
      <span className="sr-only"> · Explain wording for {text}</span>
    </summary>
    <div className={s.panel}>
      <div className={s.scale}><span>Critical</span><span>Descriptive</span><span>Favorable</span></div>
      <div className={s.rule} aria-hidden="true" />
      <div className={s.cues}>
        <b>{kind === 'summary' ? 'Summary' : kind === 'release' ? 'Release title' : 'Headline'} wording</b>
        {cues.map(cue => <mark key={cue}>{cue}</mark>)}
      </div>
      <div>{reason}</div>
      <div className={s.source}><b>Source context</b> {evidence}</div>
      {ticker && <div><b>Market link</b> {ticker} · Coverage alone cannot explain a price move.</div>}
      <div className={s.note}>Automated wording check only. It cannot verify facts, measure political bias or assess the full article.</div>
    </div>
  </details>;
}
