import { StoryLens } from "@/components/StoryLens";
import { officialNews } from '@/lib/official-news';
import s from '@/components/home/WorldDesk.module.css';

const date = new Intl.DateTimeFormat('en-US', {month:'short', day:'numeric', timeZone:'America/New_York'});

export async function OfficialNews() {
  const {items,missing} = await officialNews();
  return <section id="official" className={s.desk} aria-labelledby="official-title">
    <div className={s.head}>
      <h2 id="official-title">Official releases</h2>
      <span className={s.label}>U.S. agencies · Past 14 days</span>
    </div>
    {items.length > 0 && <div className={s.list}>
      {items.map(item => <article key={item.url}>
        <div className={s.label}>{item.source} · <time dateTime={new Date(item.date).toISOString()}>{date.format(item.date)}</time></div>
        <h3><a href={item.url} target="_blank" rel="noopener noreferrer">{item.title} ↗</a></h3>
        <StoryLens text={item.title} kind="release" />
      </article>)}
    </div>}
    {!items.length && !missing.length && <p className={s.note}>No recent agency releases.</p>}
    {missing.length > 0 && <p className={s.note}>Temporarily unavailable · {missing.join(', ')}</p>}
  </section>;
}
