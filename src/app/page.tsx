import { worldDesk } from '@/lib/world-desk';
import { withPhotos } from '@/lib/edition-photos';
import { Edition } from '@/components/home/Edition';
import { WorldDesk } from '@/components/home/WorldDesk';
import s from '@/components/home/WorldDesk.module.css';

export const revalidate = 900;

export default async function HomePage() {
  const rows = await withPhotos(await worldDesk());
  return <main className={s.page}>
    <Edition />
    <WorldDesk rows={rows.slice(0,8)} />
  </main>;
}
