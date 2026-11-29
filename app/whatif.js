// whatif.js — the "what if" calculator: what happens if the household
// spends less on dining out and entertainment. Pure arithmetic with no
// browser calls, so the result on the page can be checked by hand.
//
// The household already saves $800 a month (the November transfer to the
// emergency fund). Cutting a share of dining out and entertainment adds
// that much more each month, so a chosen savings goal is reached sooner:
// months to finish = what is still to save, divided by the monthly
// saving, rounded up to whole months.

export const BASE_MONTHLY_SAVING = 800;

export function whatIf(dining, entertainment, diningPct, entPct, goal) {
  const diningCut = (Number(dining) || 0) * (Number(diningPct) || 0) / 100;
  const entCut = (Number(entertainment) || 0) * (Number(entPct) || 0) / 100;
  const savedMonthly = Math.round((diningCut + entCut) * 100) / 100;
  const remaining = Math.max(0, (Number(goal.target) || 0) - (Number(goal.saved) || 0));
  const baseMonths = remaining <= 0 ? 0 : Math.ceil(remaining / BASE_MONTHLY_SAVING);
  const newRate = BASE_MONTHLY_SAVING + savedMonthly;
  const newMonths = remaining <= 0 ? 0 : Math.ceil(remaining / newRate);
  return {
    savedMonthly,
    savedYearly: Math.round(savedMonthly * 12 * 100) / 100,
    newMonthlySaving: Math.round(newRate * 100) / 100,
    baseMonths,
    newMonths,
    monthsSooner: baseMonths - newMonths,
    remaining,
  };
}
