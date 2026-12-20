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
  const subject = kind === 'summary' ? 'summary' : kind === 'release' ? 'release title' : 'headline';
  return <details className={s.lens} data-framing={label}>
    <summary className={s.toggle}>
      <span className={s.name}>
        <svg className={s.orbit} viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="7.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <ellipse cx="12" cy="12" rx="11.8" ry="4" transform="rotate(-36 12 12)" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
        </svg>
        {label==="Unrated" ? "About the wording" : "Story Lens"}
      </span>

      <span className={s.label}>{label==="Unrated" ? "" : label}</span>
      <span className={s.arrow} aria-hidden="true" />
      <span className="sr-only"> · Explain {subject} tone for {text}</span>
    </summary>
    <div className={s.panel}>
      {label!=="Unrated" && <span className={s.track} aria-hidden="true"><span className={s.beam} /></span>}
      {cues.length > 0 && <div className={s.cues}>
        {cues.map(cue => <mark key={cue}>{cue}</mark>)}
      </div>}
      <div>{reason}</div>
      <details className={s.about}>
        <summary>How Story Lens works</summary>
        <div>We scan the {subject} for words that sound critical, descriptive or favorable. Gray means there’s no clear reading.</div>
        <div>{evidence}</div>
        {ticker && <div>Coverage alone cannot explain a price move in {ticker}.</div>}
        <div>This checks wording only. It can miss context and doesn’t verify facts or measure political bias.</div>
      </details>
    </div>
  </details>;
}
