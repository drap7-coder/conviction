import { INPUT_LIMITS, type RetirementInputs } from './model';

export type PreviewKey = 'monthlySavings' | 'retirementAge' | 'annualSpending';
export type Trial = {key:PreviewKey; amount:number};

export function ageLabel(age:number) {
  const total = Math.round(age * 12);
  const months = total % 12;
  return String(Math.floor(total / 12)) + (months ? ` and ${months} month${months === 1 ? '' : 's'}` : '');
}

export function previewInputs(input:RetirementInputs, trial:Trial | null) {
  const limits = {
    monthlySavings: input.retirementAge === input.currentAge ? 0 : Math.min(2000, Math.floor((INPUT_LIMITS.monthlySavings[1]-input.monthlySavings)/25)*25),
    retirementAge: Math.min(100,input.endAge-1)-input.retirementAge,
    annualSpending: input.annualSpending >= 1 ? 50 : 0,
  };
  const key = trial && limits[trial.key] > 0 ? trial.key : null;
  const amount = key && trial ? Math.min(Math.max(trial.amount,1),limits[key]) : 0;
  const next = {...input};
  if (key) next[key] = key === 'annualSpending' ? Math.round(input.annualSpending*(100-amount))/100 : input[key]+amount;
  return {key,amount,limits,next};
}
