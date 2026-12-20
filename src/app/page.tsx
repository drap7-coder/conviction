import { worldDesk } from '@/lib/world-desk';
import { withPhotos } from '@/lib/edition-photos';
import { Edition } from '@/components/home/Edition';
import { WorldDesk } from '@/components/home/FrontPage';
import s from '@/components/home/Producer.module.css';

export const revalidate = 900;

export default async function HomePage() {
  const rows = await withPhotos(await worldDesk());
  return <main className={s.page+" home-producer-page general-edition"}>
    <Edition />
    <WorldDesk rows={rows} />
  </main>;
}
