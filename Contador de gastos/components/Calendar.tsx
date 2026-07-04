import type { ExpenseTemplate } from "../lib/types"

interface ExpandedItem {
  id: string
  templateId: string
  name: string
  amount: number
  date: string
  isPaid: boolean
  isActive: boolean
}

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
  
  function getWeeklyDates(year: number, month: number, dayOfWeek: number): Date[] {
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

  function getInstanceKey(templateId: string, date: string): string {
    return `${templateId}_${date}`
  }

  const [year, monthNum] = monthKey.split("-").map(Number)
  
  // Build expense map by date
  const expensesByDate: Record<string, ExpandedItem[]> = {}
  
  templates.forEach(t => {
    if (t.frequency === "monthly") {
      const dateStr = `${year}-${String(monthNum).padStart(2, "0")}-01`
      const key = t.id
      if (!expensesByDate[dateStr]) expensesByDate[dateStr] = []
      expensesByDate[dateStr].push({
        id: key,
        templateId: t.id,
        name: t.name,
        amount: t.amount,
        date: dateStr,
        isPaid: paidMap[key],
        isActive: activeMap[key] !== false
      })
    } else if (t.frequency === "start_of_month") {
      const dateStr = `${year}-${String(monthNum).padStart(2, "0")}-01`
      const key = t.id
      if (!expensesByDate[dateStr]) expensesByDate[dateStr] = []
      expensesByDate[dateStr].push({
        id: key,
        templateId: t.id,
        name: t.name,
        amount: t.amount,
        date: dateStr,
        isPaid: paidMap[key],
        isActive: activeMap[key] !== false
      })
    } else if (t.frequency === "weekly" && t.dayOfWeek !== undefined) {
      const dates = getWeeklyDates(year, monthNum, t.dayOfWeek)
      dates.forEach(date => {
        const dateStr = date.toISOString().slice(0, 10)
        const key = getInstanceKey(t.id, dateStr)
        if (!expensesByDate[dateStr]) expensesByDate[dateStr] = []
        expensesByDate[dateStr].push({
          id: key,
          templateId: t.id,
          name: t.name,
          amount: t.amount,
          date: dateStr,
          isPaid: paidMap[key],
          isActive: activeMap[key] !== false
        })
      })
    }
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
          
          const dateStr = day.toISOString().slice(0, 10)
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
              className={`day ${!isCurrentMonth ? "other-month" : ""} ${isSelected ? "selected" : ""} ${hasExpenses ? "has-expenses" : ""} ${allPaid ? "all-paid" : ""}`}
            >
              <div className="date">{day.getDate()}</div>
              {hasExpenses && anyActive && (
                <div className="indicator">
                  {allPaid ? "✓" : `${expenses.length}`}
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
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
          border: 1px solid var(--border);
        }

        h2 {
          margin: 0 0 20px 0;
          color: var(--cyan-light);
          font-size: 1.2rem;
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
          border: 2px solid var(--border);
          border-radius: 8px;
          background: var(--bg-dark);
          cursor: pointer;
          padding: 4px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          transition: all 0.2s ease;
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
          background: rgba(95, 169, 160, 0.2);
          border-color: var(--cyan-light);
          box-shadow: 0 0 8px rgba(95, 169, 160, 0.3);
        }

        .day.has-expenses {
          border-color: var(--cyan-main);
        }

        .day.all-paid {
          background: rgba(95, 169, 160, 0.15);
        }

        .date {
          font-size: 0.85rem;
          line-height: 1;
        }

        .indicator {
          font-size: 0.65rem;
          color: var(--cyan-light);
          font-weight: 700;
          margin-top: 2px;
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
