'use client';

import { editorialFocalPoint } from '@/lib/market/editorial-photo';
import Image from 'next/image';
import { useState } from 'react';
import type { HomeStory } from './briefing';
import { HomeBullFallback } from './HomeBullFallback';
import s from './Producer.module.css';

export function HomeLeadMedia({ story }: { story: HomeStory }) {
  const [failed, setFailed] = useState(false);
  if (failed || !story.imageUrl) return <HomeBullFallback themeId={story.id} />;
  return <a className={s.photo} href={story.url!} aria-label={`Read: ${story.title}`}
    target="_blank" rel="noopener noreferrer">
    <Image src={story.imageUrl} alt="" fill priority sizes="(max-width: 800px) 100vw, 570px"
      style={{objectFit: 'cover', objectPosition: editorialFocalPoint(story.id)}} onError={() => setFailed(true)} referrerPolicy="no-referrer" />
  </a>;
}
