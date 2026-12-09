import { formatMoney, summarizeMonthlyExpenses, expandMonthlyExpenses } from '../lib/expenses'
import { getCategoryBreakdown, getMonthlyTrend, getTopExpenses } from '../lib/stats'
import { getCategoryMeta } from '../lib/categories'
import CategoryDot from './CategoryDot'
import type { ExpenseTemplate, MonthlyExpenseState } from '../lib/types'

type Props = {
  templates: ExpenseTemplate[]
  monthState: MonthlyExpenseState
  monthKey: string
}

export default function Statistics({ templates, monthState, monthKey }: Props) {
  const monthData = monthState[monthKey] || { paid: {}, active: {} }
  const items = expandMonthlyExpenses(templates, monthKey, monthData.paid, monthData.active)
  const summary = summarizeMonthlyExpenses(items)
  const categoryStats = getCategoryBreakdown(templates, monthKey, monthState)
  const trend = getMonthlyTrend(templates, monthState, monthKey, 6)
  const topExpenses = getTopExpenses(templates, monthKey, monthState, 5)

  const progressPercent = summary.activeTotal > 0
    ? Math.min(100, Math.round((summary.spent / summary.activeTotal) * 100))
    : 0

  const maxTrend = Math.max(1, ...trend.map((point) => point.spent))
  const hasAnyData = templates.length > 0

  if (!hasAnyData) {
    return (
      <section className="stats empty">
        <p>Todavía no hay gastos cargados. Agrega tu primera plantilla para ver estadísticas acá.</p>
        <style jsx>{`
          .empty {
            background: var(--card-bg);
            border: 1px solid var(--border);
            border-radius: 16px;
            padding: 40px 20px;
            text-align: center;
            color: var(--muted);
          }
        `}</style>
      </section>
    )
  }

  return (
    <div className="stats">
      <section className="card progress-card">
        <h2>Progreso del mes</h2>
        <div className="progress-row">
          <div className="progress-track" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
            <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
          <span className="progress-label">{progressPercent}%</span>
        </div>
        <div className="progress-figures">
          <span>{formatMoney(summary.spent)} pagado</span>
          <span className="muted">de {formatMoney(summary.activeTotal)} comprometido</span>
        </div>
      </section>

      <section className="card">
        <h2>Gasto por categoría</h2>
        {categoryStats.length === 0 ? (
          <p className="muted">Sin gastos activos este mes.</p>
        ) : (
          <ul className="category-list">
            {categoryStats.map((stat) => (
              <li key={stat.category} className="category-row">
                <span className="category-label">
                  <CategoryDot color={stat.color} /> {stat.label}
                </span>
                <div className="category-track" title={`${stat.label}: ${formatMoney(stat.amount)}`}>
                  <div
                    className="category-fill"
                    style={{ width: `${Math.max(4, stat.percent)}%`, background: stat.color }}
                  />
                </div>
                <span className="category-amount">{formatMoney(stat.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>Tendencia (últimos 6 meses)</h2>
        <div className="trend-chart">
          {trend.map((point) => (
            <div key={point.monthKey} className="trend-bar-wrap">
              <span className="trend-value">{point.spent > 0 ? formatMoney(point.spent) : ''}</span>
              <div
                className="trend-bar"
                style={{ height: `${Math.max(4, (point.spent / maxTrend) * 100)}%` }}
                title={`${point.label}: ${formatMoney(point.spent)}`}
              />
              <span className="trend-label">{point.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Gastos más altos del mes</h2>
        {topExpenses.length === 0 ? (
          <p className="muted">Sin gastos activos este mes.</p>
        ) : (
          <ul className="top-list">
            {topExpenses.map((item, index) => {
              const meta = getCategoryMeta(item.category)
              return (
                <li key={`${item.name}-${index}`} className="top-row">
                  <CategoryDot color={meta.color} size={12} />
                  <span className="top-name">{item.name}</span>
                  <span className={`top-amount ${item.isPaid ? 'paid' : ''}`}>{formatMoney(item.amount)}</span>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <style jsx>{`
        .stats {
          display: grid;
          gap: 20px;
        }

        .card {
          background: var(--card-bg);
          border: 1px solid var(--border);
          border-radius: 12px;
          padding: 22px;
        }

        h2 {
          margin: 0 0 16px 0;
          font-size: 1.05rem;
          font-weight: 600;
          color: var(--fg);
        }

        .muted {
          color: var(--muted);
        }

        .progress-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .progress-track {
          flex: 1;
          height: 14px;
          border-radius: 999px;
          background: var(--bg-dark);
          overflow: hidden;
          border: 1px solid var(--border);
        }

        .progress-fill {
          height: 100%;
          border-radius: 999px;
          background: var(--cyan-main);
          transition: width 0.4s ease;
        }

        .progress-label {
          font-weight: 700;
          color: var(--cyan-light);
          min-width: 46px;
          text-align: right;
        }

        .progress-figures {
          display: flex;
          justify-content: space-between;
          margin-top: 12px;
          font-size: 0.9rem;
          flex-wrap: wrap;
          gap: 6px;
        }

        .category-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .category-row {
          display: grid;
          grid-template-columns: 130px 1fr 90px;
          align-items: center;
          gap: 12px;
        }

        .category-label {
          font-size: 0.9rem;
          color: var(--fg);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .category-track {
          height: 10px;
          border-radius: 999px;
          background: var(--bg-dark);
          border: 1px solid var(--border);
          overflow: hidden;
        }

        .category-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 0.4s ease;
        }

        .category-amount {
          text-align: right;
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--muted);
        }

        .trend-chart {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 10px;
          height: 180px;
          padding-top: 24px;
        }

        .trend-bar-wrap {
          flex: 1;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          gap: 6px;
          min-width: 0;
        }

        .trend-value {
          font-size: 0.7rem;
          color: var(--muted);
          white-space: nowrap;
        }

        .trend-bar {
          width: 60%;
          min-width: 14px;
          border-radius: 4px 4px 2px 2px;
          background: var(--cyan-main);
        }

        .trend-label {
          font-size: 0.75rem;
          color: var(--muted);
        }

        .top-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .top-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          background: var(--bg-dark);
          border-radius: 8px;
          border: 1px solid var(--border);
        }

        .top-name {
          flex: 1;
          color: var(--fg);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .top-amount {
          font-weight: 600;
          color: var(--fg);
        }

        .top-amount.paid {
          color: var(--muted);
          text-decoration: line-through;
        }

        @media (max-width: 640px) {
          .category-row {
            grid-template-columns: 100px 1fr 70px;
          }
        }
      `}</style>
    </div>
  )
}
