'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import s from './WorldDesk.module.css';

const editions = {
  general: {href:'/?edition=general', label:'General'},
  finance: {href:'/finance', label:'Finance'},
  personal: {href:'/for-you', label:'For You'},
};
export type EditionKey = keyof typeof editions;
const storage = 'iqbulls-home-edition';

export function EditionSwitch({ current }: {current:EditionKey}) {
  const router = useRouter();
  const [home,setHome] = useState<EditionKey>('general');
  const [error,setError] = useState(false);
  useEffect(()=>{
    try {
      const saved = localStorage.getItem(storage);
      if (saved !== 'finance' && saved !== 'personal') return;
      setHome(saved);
      if (current === 'general' && !new URLSearchParams(location.search).has('edition'))
        router.replace(editions[saved].href);
    } catch { setError(true); }
  },[current,router]);
  return <div className={s.editions}>
    <nav aria-label="Home edition">{(Object.keys(editions) as EditionKey[]).map(key =>
      <Link key={key} href={editions[key].href} prefetch={false} aria-current={current===key?'page':undefined}>
        {editions[key].label}
      </Link>)}</nav>
    {error ? <small>Home preference unavailable</small> :
      home===current ? <small>✓ Default on this browser</small> :
      <button type="button" onClick={()=>{
        try { localStorage.setItem(storage,current); setHome(current); } catch { setError(true); }
      }}>Make {editions[current].label} my home</button>}
  </div>;
}
