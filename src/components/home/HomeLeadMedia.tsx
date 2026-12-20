'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { HomeStory } from './briefing';
import s from './Producer.module.css';

export function HomeLeadMedia({ story }: { story: HomeStory }) {
  const [failed, setFailed] = useState(false);
  if (!story.imageUrl) return null;

  const picture = (
    <Image
      src={story.imageUrl}
      alt=""
      fill
      priority
      sizes="(max-width: 700px) 100vw, 40vw"
      className={s.leadImage}
      onError={() => setFailed(true)}
      referrerPolicy="no-referrer"
    />
  );

  return <figure className={s.leadFigure}>
    {!failed && story.url && <a className={s.leadImageLink} href={story.url} target="_blank" rel="noopener noreferrer" aria-label={`Read: ${story.title}`}>{picture}</a>}
    <figcaption>
      <span>Related reporting · {story.topic}</span>
      <a href={story.url ?? undefined} target="_blank" rel="noopener noreferrer">{story.title} ↗</a>
      <small>{story.publisher ?? 'Original reporting'}</small>
    </figcaption>
  </figure>;
}
