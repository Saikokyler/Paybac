import type { ExpenseCategory } from './categories'

export interface ExpenseTemplate {
  id: string
  name: string
  amount: number
  frequency: 'monthly' | 'start_of_month' | 'weekly'
  dayOfWeek?: number // 0=domingo, 1=lunes, etc. (solo para weekly)
  category: ExpenseCategory
  createdAt: string
}

export interface MonthState {
  paid: Record<string, boolean>
  active: Record<string, boolean>
}

export interface MonthlyExpenseState {
  [monthKey: string]: MonthState
}
