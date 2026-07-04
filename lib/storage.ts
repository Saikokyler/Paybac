import type { ExpenseTemplate, MonthlyExpenseState } from './types'

const TEMPLATES_KEY = 'expense_templates_v1'
const EXPENSES_KEY = 'monthly_expenses_v1'

function scopedKey(key: string, userId?: string): string {
  return userId ? `${key}_${userId}` : key
}

export function loadTemplates(userId?: string): ExpenseTemplate[]{
  try{
    if (typeof window === 'undefined') return []
    const raw = localStorage.getItem(scopedKey(TEMPLATES_KEY, userId))
    if(!raw) return []
    return JSON.parse(raw) as ExpenseTemplate[]
  }catch(e){console.error(e); return []}
}

export function saveTemplates(data: ExpenseTemplate[], userId?: string){
  try{ if (typeof window === 'undefined') return; localStorage.setItem(scopedKey(TEMPLATES_KEY, userId), JSON.stringify(data)) }catch(e){console.error(e)}
}

export function loadExpenses(userId?: string): MonthlyExpenseState{
  try{
    if (typeof window === 'undefined') return {}
    const raw = localStorage.getItem(scopedKey(EXPENSES_KEY, userId))
    if(!raw) return {}
    return JSON.parse(raw) as MonthlyExpenseState
  }catch(e){console.error(e); return {}}
}

export function saveExpenses(data: MonthlyExpenseState, userId?: string){
  try{ if (typeof window === 'undefined') return; localStorage.setItem(scopedKey(EXPENSES_KEY, userId), JSON.stringify(data)) }catch(e){console.error(e)}
}


