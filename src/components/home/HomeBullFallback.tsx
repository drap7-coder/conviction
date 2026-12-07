import Image from 'next/image';
import s from './Producer.module.css';

const THEMES: Record<string, { label: string; className: string }> = {
  'rates-fed': { label: 'Rates & Housing', className: s.bullRates },
  'ai-compute': { label: 'Tech & AI Spending', className: s.bullTech },
  'energy-oil': { label: 'Energy & Inflation', className: s.bullCommodities },
};

export function HomeBullFallback({ themeId }: { themeId: string }) {
  const theme = THEMES[themeId] ?? { label: 'The Big Picture', className: s.bullMixed };

  return <figure className={`${s.leadFigure} ${s.bullFigure} ${theme.className}`}>
    <div className={s.bullStage} aria-hidden="true">
      <span className={s.bullOrb} />
      <span className={s.bullRule} />
      <Image
        src="/iqbulls-bull.png"
        alt=""
        fill
        priority
        sizes="(max-width: 700px) 100vw, 40vw"
        className={s.bullImage}
      />
    </div>
    <figcaption>
      <span>{theme.label}</span>
      <strong>Today’s market, through the IQBulls lens</strong>
      <small>IQBulls illustration</small>
    </figcaption>
  </figure>;
}
