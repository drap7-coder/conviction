"use client";
import Link from 'next/link';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { RetirementPlanner, initialFields } from './RetirementPlanner';
import { AllocationBuilder } from './AllocationBuilder';
import styles from './RetirementPlanner.module.css';
export function RetirementWorkspace() {
  const params = useSearchParams();
  const allocation = params.get('view') === 'allocation';
  const preReturnParam = params.get('preReturn');
  const postReturnParam = params.get('postReturn');
  const preReturn = preReturnParam === null ? NaN : Number(preReturnParam);
  const postReturn = postReturnParam === null ? NaN : Number(postReturnParam);
  const suggestedReturns = Number.isFinite(preReturn) && Number.isFinite(postReturn)
    ? { preReturn, postReturn }
    : undefined;
  const [fields,setFields] = useState(() => initialFields(suggestedReturns));
  return <div className={`${styles.planner} retirement-workspace`}>
    <nav className={`${styles.workspaceTabs} retirement-workspace-tabs`} aria-label="Retirement sections">
      <Link href="/retirement" scroll={false} aria-current={!allocation ? 'page' : undefined}>Your plan</Link>
      <Link href="/retirement?view=allocation" scroll={false} aria-current={allocation ? 'page' : undefined}>Build your mix</Link>
    </nav>
    <div hidden={allocation}>
      <RetirementPlanner fields={fields} setFields={setFields} />
    </div>
    <div hidden={!allocation}><AllocationBuilder onUseReturns={(pre,post) =>
      setFields(current => ({...current, preReturn:String(pre), postReturn:String(post)}))
    } /></div>
  </div>;
}
