import type { Brief } from './briefing';
import { stamp } from './briefing';
import s from './Producer.module.css';

export function HomeHeadlines({ brief }: { brief: Brief }) {
  return <section className={s.section} aria-labelledby="home-headlines-heading">
    <div className={s.sectionHead}>
      <p className={s.kicker}>05 / In the news</p>
      <h2 id="home-headlines-heading">Three stories worth understanding</h2>
      <p className={s.sectionDek}>Plain-English context first, with every headline linked to its original article.</p>
    </div>
    {brief.stories.length ? <div className={s.headlineGrid}>
      {brief.stories.map(story => <article key={`${story.id}-${story.url ?? story.title}`} className={s.headlineCard}>
        <p className={s.storyTopic}>{story.topic}</p>
        {story.url ? <a className={s.storyLink} href={story.url} target="_blank" rel="noopener noreferrer">
          <h3>{story.title}</h3><span className="sr-only"> (opens in a new tab)</span>
        </a> : <h3 className={s.storyLink}>{story.title}</h3>}
        <p className={s.storyContext}>{story.context}</p>
        <p className={s.storyMeta}>{story.publisher?.trim() || 'Market source'} · {stamp(story.date)}</p>
      </article>)}
    </div> : <p className={s.newsEmpty}>Recent sourced headlines are temporarily unavailable. Open News to browse the latest reporting.</p>}
    <a className={s.moreNews} href="/news">Browse all news</a>
  </section>;
}
