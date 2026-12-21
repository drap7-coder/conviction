import { StoryLens } from "@/components/StoryLens";
import type { Brief } from './briefing';
import { featuredReport, stamp } from './briefing';
import s from './Producer.module.css';

export function HomeHeadlines({ brief }: { brief: Brief }) {
  const featured = featuredReport(brief);
  const stories = brief.stories.filter(story => story !== featured).slice(0, 3);
  if (featured && !stories.length) return <a className={s.moreNews} href="/news?section=business">More market news →</a>;
  return <section className={s.section} aria-labelledby="home-headlines-heading">
    <div className={s.sectionHead}>
      <h2 id="home-headlines-heading">More to read</h2><a href="/news?section=business">More market news →</a>
    </div>
    {stories.length ? <div className={s.watchGrid}>
      {stories.map((story) => <article key={`${story.id}-${story.url ?? story.title}`} className={s.headlineCard}>
        <p className={s.storyTopic}>{story.topic}</p>
        {story.url ? <a className={`${s.storyLink} report-title`} href={story.url} target="_blank" rel="noopener noreferrer">
          <h3>{story.title}</h3><span className="sr-only"> (opens in a new tab)</span>
        </a> : <h3 className={s.storyLink}>{story.title}</h3>}
        <StoryLens text={story.title} sources={story.url ? 1 : 0} />
        <details><summary>Why it matters</summary><p className={s.storyContext}>{story.context}</p></details>
        <p className={s.storyTrigger}>{story.trigger}</p>
        <p className={s.storyMeta}>{story.publisher?.trim() || 'Market source'} · {stamp(story.date)}</p>
      </article>)}
    </div> : <p className={s.newsEmpty}>Recent sourced headlines are temporarily unavailable. Open News to browse the latest reporting.</p>}
  </section>;
}
