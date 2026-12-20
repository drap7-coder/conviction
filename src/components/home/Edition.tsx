import { EditionSwitch, type EditionKey } from './EditionSwitch';
import s from './WorldDesk.module.css';

export function Edition({ edition = 'general' }: {edition?: EditionKey}) {
  return <header className={s.mast}>
    <div><h1>{{general:'IQBulls Daily', finance:'Market Brief', personal:'For You'}[edition]}</h1>
      <time>{new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'America/New_York'})} · ET</time>
    </div>
    <EditionSwitch current={edition}/>
  </header>;
}
