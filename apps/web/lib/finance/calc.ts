import type { CategoryId, Movement, RecurringPayment } from "./types";
import { daysInMonth, monthKey } from "./format";

export const sum = (xs: Movement[]) => xs.reduce((a, m) => a + m.amount, 0);

export function isPaid(r: RecurringPayment, movements: Movement[], month: string) {
  return movements.some((m) => m.recurringId === r.id && monthKey(m.date) === month);
}

export function computeSummary(movements: Movement[], recurring: RecurringPayment[], month: string, prevMonth: string) {
  const inMonth = movements.filter((m) => monthKey(m.date) === month);
  const income = sum(inMonth.filter((m) => m.type === "income"));
  const expenses = sum(inMonth.filter((m) => m.type === "expense"));
  const prevIncome = sum(movements.filter((m) => m.type === "income" && monthKey(m.date) === prevMonth));
  const pending = recurring.filter((r) => !isPaid(r, movements, month));
  const pendingAmount = pending.reduce((a, r) => a + r.amount, 0);
  return {
    inMonth,
    income,
    expenses,
    incomeDelta: prevIncome > 0 ? ((income - prevIncome) / prevIncome) * 100 : null,
    consumed: income > 0 ? (expenses / income) * 100 : 0,
    pendingAmount,
    pendingCount: pending.length,
    paidCount: recurring.length - pending.length,
    balance: income - expenses - pendingAmount,
  };
}

/** Week buckets: days 1-7, 8-14, 15-21, 22-end. */
export function weeklyFlow(inMonth: Movement[], month: string) {
  const last = daysInMonth(month);
  const ranges = [[1, 7], [8, 14], [15, 21], [22, last]];
  return ranges.map(([from, to], i) => {
    const items = inMonth.filter((m) => {
      const day = Number(m.date.slice(8, 10));
      return day >= from && day <= to;
    });
    return {
      label: `Sem ${i + 1}`,
      range: `${from}–${to}`,
      income: sum(items.filter((m) => m.type === "income")),
      expense: sum(items.filter((m) => m.type === "expense")),
    };
  });
}

export function byCategory(inMonth: Movement[]) {
  const map = new Map<CategoryId, number>();
  inMonth
    .filter((m) => m.type === "expense")
    .forEach((m) => map.set(m.category, (map.get(m.category) ?? 0) + m.amount));
  const total = Array.from(map.values()).reduce((a, b) => a + b, 0);
  return Array.from(map.entries())
    .map(([category, amount]) => ({ category, amount, pct: total ? (amount / total) * 100 : 0 }))
    .sort((a, b) => b.amount - a.amount);
}
