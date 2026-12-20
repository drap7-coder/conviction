import type { Brief } from './briefing';
import { featuredReport, stamp } from './briefing';
import s from './Producer.module.css';

export function HomeHeadlines({ brief }: { brief: Brief }) {
  const featured = featuredReport(brief);
  const stories = brief.stories.filter(story => story !== featured);
  if (featured && !stories.length) return <a className={s.moreNews} href="/news">More market news →</a>;
  return <section className={s.section} aria-labelledby="home-headlines-heading">
    <div className={s.sectionHead}>
      <p className={s.kicker}>In the news</p>
      <h2 id="home-headlines-heading">Headlines worth watching</h2>
    </div>
    {stories.length ? <div className={s.watchGrid}>
      {stories.map((story, index) => <article key={`${story.id}-${story.url ?? story.title}`} className={s.headlineCard}>
        <span className={s.pixelIndex} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <p className={s.storyTopic}>{story.topic}</p>
        {story.url ? <a className={s.storyLink} href={story.url} target="_blank" rel="noopener noreferrer">
          <h3>{story.title}</h3><span className="sr-only"> (opens in a new tab)</span>
        </a> : <h3 className={s.storyLink}>{story.title}</h3>}
        <details><summary>Why it matters</summary><p className={s.storyContext}>{story.context}</p></details>
        <p className={s.storyTrigger}>{story.trigger}</p>
        <p className={s.storyMeta}>{story.publisher?.trim() || 'Market source'} · {stamp(story.date)}</p>
      </article>)}
    </div> : <p className={s.newsEmpty}>Recent sourced headlines are temporarily unavailable. Open News to browse the latest reporting.</p>}
    <a className={s.moreNews} href="/news">More market news →</a>
  </section>;
}
