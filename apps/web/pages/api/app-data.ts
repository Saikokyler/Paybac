import type { NextApiRequest, NextApiResponse } from 'next'
import { prisma } from '@/lib/auth'
import { getSessionFromRequest } from '@/lib/session'
import { isExpenseCategory } from '@/lib/categories'
import { toClientMessage } from '@/lib/api-error'
import type { ExpenseTemplate, MonthlyExpenseState } from '@/lib/types'

type AppDataResponse = {
  templates: ExpenseTemplate[]
  monthState: MonthlyExpenseState
}

function getString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value.trim() : null
}

function parseMonthState(expenses: { instanceKey: string; paid: boolean; active: boolean }[]): MonthlyExpenseState {
  return expenses.reduce<MonthlyExpenseState>((state, expense) => {
    const separator = expense.instanceKey.indexOf('::')
    if (separator === -1) return state

    const monthKey = expense.instanceKey.slice(0, separator)
    const itemKey = expense.instanceKey.slice(separator + 2)

    if (!state[monthKey]) {
      state[monthKey] = { paid: {}, active: {} }
    }

    state[monthKey].paid[itemKey] = expense.paid
    state[monthKey].active[itemKey] = expense.active

    return state
  }, {})
}

function normalizeTemplates(templates: unknown): ExpenseTemplate[] {
  if (!Array.isArray(templates)) return []

  return templates.reduce<ExpenseTemplate[]>((normalized, template) => {
    if (!template || typeof template !== 'object') return normalized
    const data = template as Record<string, unknown>
    const id = getString(data.id)
    const name = getString(data.name) || ''
    const amount = typeof data.amount === 'number'
      ? data.amount
      : typeof data.amount === 'string' && data.amount.trim()
        ? Number(data.amount)
        : Number.NaN
    const frequency = data.frequency
    const createdAt = getString(data.createdAt) || new Date().toISOString()
    const createdAtDate = new Date(createdAt)
    const dayOfWeek = Number(data.dayOfWeek)
    const category = isExpenseCategory(data.category) ? data.category : 'otros'

    if (!id || !name || !Number.isFinite(amount) || amount < 0 || amount > Number.MAX_SAFE_INTEGER / 100) return normalized
    if (frequency !== 'monthly' && frequency !== 'start_of_month' && frequency !== 'weekly') return normalized
    if (Number.isNaN(createdAtDate.getTime())) return normalized
    if (frequency === 'weekly' && (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6)) return normalized

    normalized.push({
      id,
      name,
      amount: Math.round(amount * 100) / 100,
      frequency,
      dayOfWeek: frequency === 'weekly' ? dayOfWeek : undefined,
      category,
      createdAt: createdAtDate.toISOString(),
    })

    return normalized
  }, [])
}

function normalizeMonthState(monthState: unknown): MonthlyExpenseState {
  if (!monthState || typeof monthState !== 'object') return {}

  return Object.entries(monthState as Record<string, unknown>).reduce<MonthlyExpenseState>((state, [monthKey, rawMonth]) => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(monthKey) || !rawMonth || typeof rawMonth !== 'object') return state

    const month = rawMonth as { paid?: unknown; active?: unknown }
    const paid = month.paid && typeof month.paid === 'object' ? month.paid as Record<string, unknown> : {}
    const active = month.active && typeof month.active === 'object' ? month.active as Record<string, unknown> : {}

    state[monthKey] = {
      paid: Object.fromEntries(Object.entries(paid).map(([key, value]) => [key, value === true])),
      active: Object.fromEntries(Object.entries(active).map(([key, value]) => [key, value !== false])),
    }

    return state
  }, {})
}

async function handleGet(userId: string, res: NextApiResponse<AppDataResponse | { error: string }>) {
  const [templates, expenses] = await Promise.all([
    prisma.expenseTemplate.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.monthlyExpense.findMany({
      where: { userId },
      select: { instanceKey: true, paid: true, active: true },
    }),
  ])

  return res.status(200).json({
    templates: templates.map((template) => ({
      id: template.id,
      name: template.name,
      amount: template.amount,
      frequency: template.frequency as ExpenseTemplate['frequency'],
      dayOfWeek: template.dayOfWeek ?? undefined,
      category: isExpenseCategory(template.category) ? template.category : 'otros',
      createdAt: template.createdAt.toISOString(),
    })),
    monthState: parseMonthState(expenses),
  })
}

async function handlePut(
  userId: string,
  req: NextApiRequest,
  res: NextApiResponse<AppDataResponse | { error: string }>
) {
  const templates = normalizeTemplates(req.body?.templates)
  const monthState = normalizeMonthState(req.body?.monthState)

  await prisma.$transaction(async (tx) => {
    await tx.monthlyExpense.deleteMany({ where: { userId } })
    await tx.expenseTemplate.deleteMany({ where: { userId } })

    if (templates.length > 0) {
      await tx.expenseTemplate.createMany({
        data: templates.map((template) => ({
          id: template.id,
          userId,
          name: template.name,
          amount: template.amount,
          frequency: template.frequency,
          dayOfWeek: template.frequency === 'weekly' ? template.dayOfWeek ?? null : null,
          category: template.category,
          createdAt: new Date(template.createdAt),
        })),
      })
    }

    const expenseRows = Object.entries(monthState).flatMap(([monthKey, month]) => {
      const itemKeys = new Set([...Object.keys(month.paid), ...Object.keys(month.active)])

      return Array.from(itemKeys).map((itemKey) => ({
        userId,
        templateId: itemKey,
        instanceKey: `${monthKey}::${itemKey}`,
        paid: month.paid[itemKey] === true,
        active: month.active[itemKey] !== false,
      }))
    })

    if (expenseRows.length > 0) {
      await tx.monthlyExpense.createMany({ data: expenseRows })
    }
  })

  return res.status(200).json({ templates, monthState })
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) {
      return res.status(401).json({ error: 'No autenticado' })
    }

    if (req.method === 'GET') {
      return handleGet(session.userId, res)
    }

    if (req.method === 'PUT') {
      return handlePut(session.userId, req, res)
    }

    return res.status(405).json({ error: 'Method not allowed' })
  } catch (error) {
    console.error('Error syncing app data:', error)
    return res.status(500).json({ error: toClientMessage(error, 'Error guardando datos') })
  }
}
