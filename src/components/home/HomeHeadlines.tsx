import type { Brief } from './briefing';
import { stamp } from './briefing';
import s from './Producer.module.css';

export function HomeHeadlines({ brief }: { brief: Brief }) {
  return <section className={s.section} aria-labelledby="home-headlines-heading">
    <div className={s.sectionHead}>
      <p className={s.kicker}>03 / What to Watch This Week</p>
      <h2 id="home-headlines-heading">Three stories—and the trigger that matters next</h2>
    </div>
    {brief.stories.length ? <div className={s.watchGrid}>
      {brief.stories.map((story, index) => <article key={`${story.id}-${story.url ?? story.title}`} className={s.headlineCard}>
        <span className={s.pixelIndex} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <p className={s.storyTopic}>{story.topic}</p>
        {story.url ? <a className={s.storyLink} href={story.url} target="_blank" rel="noopener noreferrer">
          <h3>{story.title}</h3><span className="sr-only"> (opens in a new tab)</span>
        </a> : <h3 className={s.storyLink}>{story.title}</h3>}
        <p className={s.storyContext}><strong>Why it matters:</strong> {story.context}</p>
        <p className={s.storyTrigger}><strong>Watch next:</strong> {story.trigger}</p>
        <p className={s.storyMeta}>{story.publisher?.trim() || 'Market source'} · {stamp(story.date)}</p>
      </article>)}
    </div> : <p className={s.newsEmpty}>Recent sourced headlines are temporarily unavailable. Open News to browse the latest reporting.</p>}
    <a className={s.moreNews} href="/news">Open the filtered news feed</a>
  </section>;
}
