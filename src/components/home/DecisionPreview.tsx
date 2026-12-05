import Link from 'next/link';
import type { Brief } from './briefing';
import { signed } from './briefing';
import s from './Producer.module.css';

export function DecisionPreview({ brief }: { brief: Brief }) {
  const rate = brief.signals['^TNX'];
  const risk = brief.spread === null
    ? 'Waiting for comparable market data'
    : `${Math.abs(brief.spread).toFixed(2)} points toward ${brief.spread >= 0 ? 'risk' : 'safety'}`;
  const cost = brief.signals.USO.move === null
    ? 'Oil-cost signal unavailable'
    : `Oil-cost signal ${signed(brief.signals.USO.move)}`;

  return <section className={s.decisionPreview} aria-labelledby="decision-preview-heading">
    <div className={s.previewIntro}>
      <p className={s.heroEyebrow}>The IQBulls difference</p>
      <h2 id="decision-preview-heading">The market gives you data. We turn it into three decisions.</h2>
      <p>Every signal is translated into the question it may affect—then separated from what the data cannot prove.</p>
    </div>
    <div className={s.previewDecisions}>
      <article><span>Financing</span><strong>{rate.value === null ? 'Current rate signal unavailable' : `${rate.value.toFixed(2)}% reference yield`}</strong><p>Recheck the actual cost and timing of borrowed money.</p></article>
      <article><span>Risk</span><strong>{risk}</strong><p>See whether markets currently favor growth or protection.</p></article>
      <article><span>Operating costs</span><strong>{cost}</strong><p>Know when travel, freight or production assumptions deserve another look.</p></article>
    </div>
    <div className={s.previewFooter}><p><strong>Make it yours.</strong> Connect a portfolio and IQBulls can replace broad examples with the positions, concentrations and events you actually own.</p><Link href="/portfolio">Preview my portfolio brief</Link></div>
  </section>;
}
