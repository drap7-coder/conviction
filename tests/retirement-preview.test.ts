import { it,expect } from 'vitest';
import { DEFAULT_RETIREMENT as base, projectRetirement } from '@/lib/retirement/model';
import { ageLabel, previewInputs } from '@/lib/retirement/preview';

it('changes one assumption and leaves the original alone',()=>{
  const {next} = previewInputs(base,{key:'monthlySavings',amount:100});
  expect(next).toEqual({...base,monthlySavings:600});
  expect(base.monthlySavings).toBe(500);
  expect(projectRetirement(next).projected).toBeGreaterThan(projectRetirement(base).projected);
  const spending = previewInputs(base,{key:'annualSpending',amount:10}).next;
  expect(spending.annualSpending).toBe(45000);
  expect(projectRetirement(spending).projected).toBe(projectRetirement(base).projected);
});
it('bounds the preview at the retirement and savings limits',()=>{
  const trial = {key:'retirementAge',amount:2} as const;
  expect(previewInputs({...base,endAge:67},trial).next.retirementAge).toBe(66);
  expect(previewInputs({...base,retirementAge:100,endAge:110},trial).key).toBeNull();
  expect(previewInputs({...base,currentAge:65},{key:'monthlySavings',amount:100}).key).toBeNull();
  expect(previewInputs({...base,monthlySavings:999975},{key:'monthlySavings',amount:100}).next.monthlySavings).toBe(1000000);
});
it('labels exact model months',()=>{
  expect(ageLabel(71+1/12)).toBe('71 and 1 month');
  expect(ageLabel(71+11/12)).toBe('71 and 11 months');
  expect(ageLabel(71)).toBe('71');
});
