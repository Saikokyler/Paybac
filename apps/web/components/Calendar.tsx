import { expandMonthlyExpenses, toLocalDateKey, type ExpandedExpenseItem } from "../lib/expenses"
import type { ExpenseTemplate } from "../lib/types"

type Props = {
  templates: ExpenseTemplate[]
  monthKey: string
  paidMap: Record<string, boolean>
  activeMap: Record<string, boolean>
  selectedDate: string
  onSelectDate: (date: string) => void
}

export default function Calendar({
  templates,
  monthKey,
  paidMap,
  activeMap,
  selectedDate,
  onSelectDate
}: Props) {

  const [year, monthNum] = monthKey.split("-").map(Number)
  const items = expandMonthlyExpenses(templates, monthKey, paidMap, activeMap)

  const expensesByDate: Record<string, ExpandedExpenseItem[]> = {}
  items.forEach((item) => {
    if (!expensesByDate[item.date]) expensesByDate[item.date] = []
    expensesByDate[item.date].push(item)
  })

  // Get calendar days
  const firstDayOfMonth = new Date(year, monthNum - 1, 1)
  const lastDayOfMonth = new Date(year, monthNum, 0)
  const startDate = new Date(firstDayOfMonth)
  startDate.setDate(startDate.getDate() - startDate.getDay())

  const days: (Date | null)[] = []
  let current = new Date(startDate)
  while (current <= lastDayOfMonth || days.length % 7 !== 0) {
    days.push(current <= lastDayOfMonth ? new Date(current) : null)
    current.setDate(current.getDate() + 1)
  }

  const DAYS_OF_WEEK = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sab"]

  return (
    <section className="calendar">
      <h2>Calendario</h2>

      <div className="weekdays">
        {DAYS_OF_WEEK.map(d => <div key={d} className="weekday">{d}</div>)}
      </div>

      <div className="grid">
        {days.map((day, i) => {
          if (!day) return <div key={`empty-${i}`} className="day empty"></div>

          const dateStr = toLocalDateKey(day)
          const isSelected = dateStr === selectedDate
          const isCurrentMonth = day.getMonth() === monthNum - 1
          const expenses = expensesByDate[dateStr] || []
          const hasExpenses = expenses.length > 0
          const allPaid = expenses.length > 0 && expenses.every(e => e.isPaid)
          const anyActive = expenses.some(e => e.isActive)

          return (
            <button
              key={dateStr}
              onClick={() => onSelectDate(dateStr)}
              className={`day ${!isCurrentMonth ? "other-month" : ""} ${isSelected ? "selected" : ""}`}
            >
              <div className="date">{day.getDate()}</div>
              {hasExpenses && anyActive && (
                <div className={`indicator ${allPaid ? "done" : ""}`}>
                  {allPaid ? "✓" : expenses.length}
                </div>
              )}
            </button>
          )
        })}
      </div>

      <style jsx>{`
        .calendar {
          background: var(--card-bg);
          border-radius: 12px;
          padding: 20px;
          border: 1px solid var(--border);
        }

        h2 {
          margin: 0 0 20px 0;
          color: var(--fg);
          font-size: 1.05rem;
          font-weight: 600;
        }

        .weekdays {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 4px;
          margin-bottom: 8px;
        }

        .weekday {
          text-align: center;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--muted);
          padding: 8px 0;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 4px;
        }

        .day {
          aspect-ratio: 1;
          border: 1px solid var(--border);
          border-radius: 8px;
          background: var(--bg-dark);
          cursor: pointer;
          padding: 4px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          transition: border-color 0.15s ease, background-color 0.15s ease;
          color: var(--fg);
          font-weight: 500;
          font-size: 0.9rem;
        }

        .day.empty {
          border: none;
          background: transparent;
          cursor: default;
        }

        .day.other-month {
          opacity: 0.3;
        }

        .day:not(.empty):hover {
          border-color: var(--cyan-main);
        }

        .day.selected {
          background: rgba(95, 169, 160, 0.12);
          border-color: var(--cyan-main);
        }

        .date {
          font-size: 0.85rem;
          line-height: 1;
        }

        .indicator {
          font-size: 0.65rem;
          color: var(--muted);
          font-weight: 700;
          margin-top: 2px;
        }

        .indicator.done {
          color: var(--cyan-main);
        }

        @media (max-width: 768px) {
          .calendar {
            padding: 16px;
          }
        }
      `}</style>
    </section>
  )
}
