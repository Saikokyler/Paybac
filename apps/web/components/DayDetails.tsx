import { expandMonthlyExpenses } from "../lib/expenses"
import { getCategoryMeta } from "../lib/categories"
import CategoryDot from "./CategoryDot"
import type { ExpenseTemplate } from "../lib/types"

type Props = {
  templates: ExpenseTemplate[]
  monthKey: string
  paidMap: Record<string, boolean>
  activeMap: Record<string, boolean>
  onTogglePaid: (id: string) => void
  onToggleActive: (id: string) => void
  selectedDate: string
}

export default function DayDetails({
  templates,
  monthKey,
  paidMap,
  activeMap,
  onTogglePaid,
  onToggleActive,
  selectedDate
}: Props) {
  const items = expandMonthlyExpenses(templates, monthKey, paidMap, activeMap)
  const expenses = items.filter((item) => item.date === selectedDate)

  const total = expenses
    .filter(e => e.isActive)
    .reduce((s, e) => s + e.amount, 0)

  const paid = expenses
    .filter(e => e.isActive && e.isPaid)
    .reduce((s, e) => s + e.amount, 0)

  const dateObj = new Date(selectedDate + "T00:00:00")
  const dayName = dateObj.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" })

  return (
    <section className="details">
      <h2>{dayName.charAt(0).toUpperCase() + dayName.slice(1)}</h2>

      {expenses.length === 0 ? (
        <p className="empty-state">Sin gastos este día</p>
      ) : (
        <>
          <div className="summary">
            <div className="summary-item">
              <span className="label">Total</span>
              <span className="value">${total.toFixed(2)}</span>
            </div>
            <div className="summary-item">
              <span className="label">Pagado</span>
              <span className="value paid">${paid.toFixed(2)}</span>
            </div>
          </div>

          <ul className="list">
            {expenses.map(e => {
              const meta = getCategoryMeta(e.category)
              return (
                <li key={e.id} className={`item ${e.isPaid ? "paid" : ""} ${!e.isActive ? "inactive" : ""}`}>
                  <div className="info">
                    <h3 className={e.isPaid ? "strikethrough" : ""}>
                      <CategoryDot color={meta.color} /> {e.name}
                    </h3>
                    <div className="amount">${e.amount.toFixed(2)}</div>
                  </div>

                  <div className="controls">
                    <label className="checkbox">
                      <input type="checkbox" checked={e.isPaid} onChange={() => onTogglePaid(e.id)} />
                      <span className="check-label">Pagado</span>
                    </label>
                    <label className="checkbox">
                      <input type="checkbox" checked={e.isActive} onChange={() => onToggleActive(e.id)} />
                      <span className="check-label">Activo</span>
                    </label>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}

      <style jsx>{`
        .details {
          background: var(--card-bg);
          border-radius: 12px;
          padding: 20px;
          border: 1px solid var(--border);
          flex: 1;
        }

        h2 {
          margin: 0 0 20px 0;
          color: var(--fg);
          font-size: 1.05rem;
          font-weight: 600;
        }

        .empty-state {
          text-align: center;
          color: var(--muted);
          padding: 40px 20px;
        }

        .summary {
          display: flex;
          gap: 20px;
          margin-bottom: 20px;
          padding: 16px;
          background: var(--bg-dark);
          border-radius: 10px;
          border: 1px solid var(--border);
        }

        .summary-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .label {
          font-size: 0.85rem;
          color: var(--muted);
          font-weight: 500;
        }

        .value {
          font-size: 1.3rem;
          font-weight: 600;
          color: var(--fg);
        }

        .value.paid {
          color: var(--cyan-main);
        }

        .list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px;
          background: var(--bg-dark);
          border-radius: 10px;
          border: 1px solid var(--border);
          transition: border-color 0.15s ease, opacity 0.15s ease;
        }

        .item:hover {
          border-color: var(--cyan-main);
        }

        .item.paid {
          opacity: 0.6;
        }

        .item.inactive {
          opacity: 0.5;
        }

        .info {
          flex: 1;
        }

        .info h3 {
          margin: 0 0 4px 0;
          font-size: 1rem;
          color: var(--fg);
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
        }

        .info h3.strikethrough {
          text-decoration: line-through;
          color: var(--muted);
        }

        .amount {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--muted);
        }

        .controls {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .checkbox {
          display: flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          user-select: none;
        }

        .checkbox input {
          width: 18px;
          height: 18px;
          cursor: pointer;
          accent-color: var(--cyan-main);
          margin: 0;
          padding: 0;
        }

        .check-label {
          font-size: 0.85rem;
          color: var(--muted);
          cursor: pointer;
        }

        @media (max-width: 768px) {
          .details {
            padding: 16px;
          }

          .item {
            flex-direction: column;
            align-items: flex-start;
          }

          .controls {
            width: 100%;
            margin-top: 10px;
            justify-content: space-between;
          }
        }
      `}</style>
    </section>
  )
}
