import Link from 'next/link';
import s from './WorldDesk.module.css';

export function Edition({finance=false}:{finance?:boolean}) {
  return <header className={s.mast}>
    <div><h1>{finance ? 'Market Brief' : 'IQBulls Daily'}</h1>
      <time>{new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'America/New_York'})} · ET</time>
    </div>
    <nav aria-label="Home edition">
      <Link href="/" aria-current={!finance?'page':undefined}>General</Link>
      <Link href="/finance" prefetch={false} aria-current={finance?'page':undefined}>Finance</Link>
    </nav>
  </header>;
}
