"use client";
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { RetirementPlanner } from './RetirementPlanner';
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
  return <div className={`${styles.planner} retirement-workspace`}>
    <nav className={`${styles.workspaceTabs} retirement-workspace-tabs`} aria-label="Retirement sections">
      <Link href="/retirement" scroll={false} aria-current={!allocation ? 'page' : undefined}>Your plan</Link>
      <Link href="/retirement?view=allocation" scroll={false} aria-current={allocation ? 'page' : undefined}>Build your mix</Link>
    </nav>
    <div hidden={allocation}>
      <RetirementPlanner
        key={`${preReturnParam ?? 'default'}-${postReturnParam ?? 'default'}`}
        suggestedReturns={suggestedReturns}
      />
    </div>
    <div hidden={!allocation}><AllocationBuilder /></div>
  </div>;
}
