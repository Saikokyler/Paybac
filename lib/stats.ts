import type { ExpenseTemplate, MonthlyExpenseState } from './types'
import { expandMonthlyExpenses, summarizeMonthlyExpenses } from './expenses'
import { CATEGORIES, type ExpenseCategory } from './categories'

export interface CategoryStat {
  category: ExpenseCategory
  label: string
  color: string
  amount: number
  percent: number
}

export function getCategoryBreakdown(
  templates: ExpenseTemplate[],
  monthKey: string,
  monthState: MonthlyExpenseState
): CategoryStat[] {
  const monthData = monthState[monthKey] || { paid: {}, active: {} }
  const items = expandMonthlyExpenses(templates, monthKey, monthData.paid, monthData.active)
  const active = items.filter((item) => item.isActive)
  const total = active.reduce((sum, item) => sum + item.amount, 0)

  const totals = new Map<ExpenseCategory, number>()
  active.forEach((item) => {
    totals.set(item.category, (totals.get(item.category) ?? 0) + item.amount)
  })

  return CATEGORIES.map((meta) => ({
    category: meta.id,
    label: meta.label,
    color: meta.color,
    amount: totals.get(meta.id) ?? 0,
    percent: total > 0 ? ((totals.get(meta.id) ?? 0) / total) * 100 : 0,
  }))
    .filter((stat) => stat.amount > 0)
    .sort((a, b) => b.amount - a.amount)
}

export interface MonthTrendPoint {
  monthKey: string
  label: string
  spent: number
  activeTotal: number
}

function shiftMonthKey(monthKey: string, delta: number): string {
  const [year, month] = monthKey.split('-').map(Number)
  const d = new Date(year, month - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function monthLabel(monthKey: string): string {
  const [year, month] = monthKey.split('-').map(Number)
  const d = new Date(year, month - 1, 1)
  const label = d.toLocaleDateString('es-ES', { month: 'short' })
  return (label.charAt(0).toUpperCase() + label.slice(1)).replace('.', '')
}

export function getMonthlyTrend(
  templates: ExpenseTemplate[],
  monthState: MonthlyExpenseState,
  currentMonthKey: string,
  monthsBack = 6
): MonthTrendPoint[] {
  const points: MonthTrendPoint[] = []

  for (let i = monthsBack - 1; i >= 0; i--) {
    const monthKey = shiftMonthKey(currentMonthKey, -i)
    const monthData = monthState[monthKey] || { paid: {}, active: {} }
    const items = expandMonthlyExpenses(templates, monthKey, monthData.paid, monthData.active)
    const summary = summarizeMonthlyExpenses(items)

    points.push({
      monthKey,
      label: monthLabel(monthKey),
      spent: summary.spent,
      activeTotal: summary.activeTotal,
    })
  }

  return points
}

export interface TopExpenseItem {
  name: string
  amount: number
  category: ExpenseCategory
  isPaid: boolean
}

export function getTopExpenses(
  templates: ExpenseTemplate[],
  monthKey: string,
  monthState: MonthlyExpenseState,
  limit = 5
): TopExpenseItem[] {
  const monthData = monthState[monthKey] || { paid: {}, active: {} }
  const items = expandMonthlyExpenses(templates, monthKey, monthData.paid, monthData.active)

  return items
    .filter((item) => item.isActive)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit)
    .map((item) => ({ name: item.name, amount: item.amount, category: item.category, isPaid: item.isPaid }))
}
