'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { HomeStory } from './briefing';
import s from './Producer.module.css';

export function HomeLeadMedia({ story }: { story: HomeStory }) {
  const [failed, setFailed] = useState(false);
  if (!story.imageUrl || failed) return null;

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
    {story.url ? <a className={s.leadImageLink} href={story.url} target="_blank" rel="noopener noreferrer" aria-label={`Read: ${story.title}`}>{picture}</a> : picture}
    <figcaption>
      <span>{story.topic}</span>
      {story.url ? <a href={story.url} target="_blank" rel="noopener noreferrer">{story.title}</a> : <strong>{story.title}</strong>}
      <small>{story.publisher ?? 'Original reporting'}</small>
    </figcaption>
  </figure>;
}
