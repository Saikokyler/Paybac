import { formatMoney, summarizeMonthlyExpenses, type ExpandedExpenseItem } from '../lib/expenses'

type Props = {
  expenses: ExpandedExpenseItem[]
}

export default function MonthlySummary({ expenses }: Props) {
  const summary = summarizeMonthlyExpenses(expenses)

  return (
    <section className="monthly-summary" aria-label="Resumen mensual">
      <div className="metric">
        <span className="label">Gastado este mes</span>
        <strong className="value spent">{formatMoney(summary.spent)}</strong>
      </div>

      <div className="metric">
        <span className="label">Potencial del mes</span>
        <strong className="value potential">{formatMoney(summary.potential)}</strong>
        <span className="hint">Si se paga y se asiste a todo</span>
      </div>

      <style jsx>{`
        .monthly-summary {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 12px;
          margin-bottom: 20px;
        }

        .metric {
          min-width: 0;
          background: var(--card-bg);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 16px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.22);
        }

        .label,
        .hint {
          display: block;
          color: var(--muted);
          font-size: 0.9rem;
          line-height: 1.25;
        }

        .value {
          display: block;
          margin-top: 6px;
          color: var(--cyan-light);
          font-size: 1.8rem;
          line-height: 1.1;
          overflow-wrap: anywhere;
        }

        .value.spent {
          color: var(--fg);
        }

        .hint {
          margin-top: 6px;
          font-size: 0.8rem;
        }

        @media (max-width: 640px) {
          .monthly-summary {
            grid-template-columns: 1fr;
          }

          .value {
            font-size: 1.5rem;
          }
        }
      `}</style>
    </section>
  )
}
