export type ExpenseCategory =
  | 'vivienda'
  | 'comida'
  | 'transporte'
  | 'ocio'
  | 'salud'
  | 'educacion'
  | 'suscripciones'
  | 'otros'

export interface CategoryMeta {
  id: ExpenseCategory
  label: string
  color: string
}

// Colores validados (contraste + separación CVD) contra el fondo de tarjeta oscuro de la app.
export const CATEGORIES: CategoryMeta[] = [
  { id: 'vivienda', label: 'Vivienda', color: '#3987e5' },
  { id: 'comida', label: 'Comida', color: '#199e70' },
  { id: 'transporte', label: 'Transporte', color: '#c98500' },
  { id: 'ocio', label: 'Ocio', color: '#008300' },
  { id: 'salud', label: 'Salud', color: '#9085e9' },
  { id: 'educacion', label: 'Educación', color: '#e66767' },
  { id: 'suscripciones', label: 'Suscripciones', color: '#d55181' },
  { id: 'otros', label: 'Otros', color: '#d95926' },
]

const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.id, c]))

export function getCategoryMeta(id?: string | null): CategoryMeta {
  return CATEGORY_MAP.get(id as ExpenseCategory) ?? CATEGORY_MAP.get('otros')!
}

export function isExpenseCategory(value: unknown): value is ExpenseCategory {
  return typeof value === 'string' && CATEGORY_MAP.has(value as ExpenseCategory)
}
