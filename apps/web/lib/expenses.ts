import type { ExpenseTemplate } from './types'
import type { ExpenseCategory } from './categories'

export interface ExpandedExpenseItem {
  id: string
  templateId: string
  name: string
  amount: number
  date: string
  category: ExpenseCategory
  isPaid: boolean
  isActive: boolean
}

export interface MonthlyExpenseSummary {
  spent: number
  potential: number
  activeTotal: number
  pendingActive: number
}

export function toLocalDateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getWeeklyDates(year: number, month: number, dayOfWeek: number): Date[] {
  const dates: Date[] = []
  const firstDay = new Date(year, month - 1, 1)
  const lastDay = new Date(year, month, 0)

  let current = new Date(firstDay)
  current.setDate(current.getDate() - current.getDay() + dayOfWeek)
  if (current < firstDay) current.setDate(current.getDate() + 7)

  while (current <= lastDay) {
    if (current.getMonth() === month - 1) {
      dates.push(new Date(current))
    }
    current.setDate(current.getDate() + 7)
  }

  return dates
}

export function getInstanceKey(templateId: string, date: string): string {
  return `${templateId}_${date}`
}

export function expandMonthlyExpenses(
  templates: ExpenseTemplate[],
  monthKey: string,
  paidMap: Record<string, boolean>,
  activeMap: Record<string, boolean>
): ExpandedExpenseItem[] {
  const [year, monthNum] = monthKey.split('-').map(Number)
  const items: ExpandedExpenseItem[] = []
  const firstDay = `${year}-${String(monthNum).padStart(2, '0')}-01`

  templates.forEach((template) => {
    if (template.frequency === 'monthly' || template.frequency === 'start_of_month') {
      items.push({
        id: template.id,
        templateId: template.id,
        name: template.name,
        amount: template.amount,
        date: firstDay,
        category: template.category,
        isPaid: paidMap[template.id] === true,
        isActive: activeMap[template.id] !== false,
      })
      return
    }

    if (template.frequency === 'weekly' && template.dayOfWeek !== undefined) {
      const dates = getWeeklyDates(year, monthNum, template.dayOfWeek)

      dates.forEach((date) => {
        const dateStr = toLocalDateKey(date)
        const key = getInstanceKey(template.id, dateStr)

        items.push({
          id: key,
          templateId: template.id,
          name: template.name,
          amount: template.amount,
          date: dateStr,
          category: template.category,
          isPaid: paidMap[key] === true,
          isActive: activeMap[key] !== false,
        })
      })
    }
  })

  return items
}

export function summarizeMonthlyExpenses(items: ExpandedExpenseItem[]): MonthlyExpenseSummary {
  const spent = items
    .filter((item) => item.isActive && item.isPaid)
    .reduce((sum, item) => sum + item.amount, 0)

  const activeTotal = items
    .filter((item) => item.isActive)
    .reduce((sum, item) => sum + item.amount, 0)

  const potential = items.reduce((sum, item) => sum + item.amount, 0)

  return {
    spent,
    potential,
    activeTotal,
    pendingActive: activeTotal - spent,
  }
}

export function formatMoney(value: number): string {
  return `$${value.toFixed(2)}`
}
