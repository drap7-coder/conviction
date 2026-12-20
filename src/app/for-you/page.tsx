import Link from 'next/link';
import { Edition } from '@/components/home/Edition';
import { Daily } from '@/components/home/Daily';
import { pageMetadata } from '@/lib/seo';
import s from '@/components/home/WorldDesk.module.css';
import './daily.css';

export const metadata = pageMetadata({title:'For You',path:'/for-you',description:'Your daily company brief, with sourced updates on holdings and followed companies.',index:false});
export const revalidate = 900;

export default function ForYou() {
  return <main className={s.page+' home-producer-page daily-edition'}>
    <Edition edition="personal"/>
    <Daily/>
    <nav className="brief-destinations" aria-label="Continue exploring">
      <Link href="/portfolio">Holdings →</Link>
      <Link href="/portfolio?view=watchlist">Watchlist →</Link>
      <Link href="/finance">Market brief →</Link>
    </nav>
  </main>;
}
