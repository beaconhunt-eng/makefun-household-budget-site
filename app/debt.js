// debt.js — the debt payoff calculator, pure arithmetic with no browser
// calls so it can be checked by hand. Each month the debt grows by one
// month of interest (APR divided by 12) and shrinks by the payment; the
// last payment is only what is still owed. Paying the same amount every
// month, the loop below is exactly what a bank statement would show.

export function simulatePayoff(balance, apr, payment) {
  const owed = Number(balance) || 0;
  const monthlyRate = (Number(apr) || 0) / 100 / 12;
  const pay = Number(payment) || 0;
  if (owed <= 0) return { months: 0, totalInterest: 0, totalPaid: 0, never: false };
  if (pay <= 0 || (monthlyRate > 0 && pay <= owed * monthlyRate)) {
    return { months: 0, totalInterest: 0, totalPaid: 0, never: true };
  }
  let remaining = owed;
  let totalInterest = 0;
  let totalPaid = 0;
  let months = 0;
  while (remaining > 0 && months < 1200) {
    const interest = remaining * monthlyRate;
    const thisPayment = Math.min(pay, remaining + interest);
    totalInterest += interest;
    totalPaid += thisPayment;
    remaining = remaining + interest - thisPayment;
    months += 1;
  }
  return {
    months,
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalPaid: Math.round(totalPaid * 100) / 100,
    never: remaining > 0,
  };
}

// One debt, two plans: the monthly payment as it stands, and the same
// payment plus an extra amount. The difference is the interest saved and
// the months cut off the debt.
export function payoffPlan(balance, apr, payment, extra) {
  const base = simulatePayoff(balance, apr, payment);
  const boosted = simulatePayoff(balance, apr, Number(payment) + Number(extra || 0));
  return {
    base,
    boosted,
    monthsSaved: base.never || boosted.never ? 0 : base.months - boosted.months,
    interestSaved: base.never || boosted.never
      ? 0
      : Math.round((base.totalInterest - boosted.totalInterest) * 100) / 100,
  };
}
