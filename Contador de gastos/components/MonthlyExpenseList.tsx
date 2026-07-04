import type { ExpenseTemplate } from "../lib/types"

type Props = {
  templates: ExpenseTemplate[]
  monthKey: string
  paidMap: Record<string, boolean>
  activeMap: Record<string, boolean>
  onTogglePaid: (id: string) => void
  onToggleActive: (id: string) => void
}

interface ExpandedItem {
  id: string
  templateId: string
  name: string
  amount: number
  date?: string
  isPaid: boolean
  isActive: boolean
}

const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sab"]

export default function MonthlyExpenseList({ 
  templates, monthKey, paidMap, activeMap, onTogglePaid, onToggleActive 
}: Props){
  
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

  const expanded: ExpandedItem[] = []

  templates.forEach(t => {
    if (t.frequency === "monthly") {
      expanded.push({
        id: t.id,
        templateId: t.id,
        name: t.name,
        amount: t.amount,
        isPaid: paidMap[t.id],
        isActive: activeMap[t.id] !== false
      })
    } else if (t.frequency === "start_of_month") {
      expanded.push({
        id: t.id,
        templateId: t.id,
        name: t.name,
        amount: t.amount,
        isPaid: paidMap[t.id],
        isActive: activeMap[t.id] !== false
      })
    } else if (t.frequency === "weekly" && t.dayOfWeek !== undefined) {
      const dates = getWeeklyDates(year, monthNum, t.dayOfWeek)
      dates.forEach(date => {
        const dateStr = date.toISOString().slice(0, 10)
        const key = getInstanceKey(t.id, dateStr)
        expanded.push({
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

  const total = expanded
    .filter(e => e.isActive)
    .reduce((s, e) => s + e.amount, 0)

  const paid = expanded
    .filter(e => e.isActive && e.isPaid)
    .reduce((s, e) => s + e.amount, 0)

  return (
    <section className="card">
      <div className="header">
        <h2>Gastos del mes</h2>
        <div className="summary">
          <span>Total: <strong className="total">${total.toFixed(2)}</strong></span>
          <span className="paid-amount">Pagado: <strong>${paid.toFixed(2)}</strong></span>
        </div>
      </div>

      <ul className="list">
        {expanded.map(e => (
          <li key={e.id} className={`item ${e.isPaid ? "paid" : ""} ${!e.isActive ? "inactive" : ""}`}>
            <div className="info">
              <h3 className={e.isPaid ? "strikethrough" : ""}>{e.name}</h3>
              <div className="meta">
                ${e.amount.toFixed(2)} {e.date ? ` - ${new Date(e.date + "T00:00:00").toLocaleDateString("es-ES", { weekday: "short", day: "numeric" })}` : ""}
              </div>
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
        ))}
      </ul>

      {expanded.length === 0 && (
        <p style={{textAlign:"center", color:"var(--muted)", margin:"20px 0"}}>
          Sin gastos en la plantilla. Crea una primero.
        </p>
      )}

      <style jsx>{`
        .card{background:var(--card-bg);border-radius:12px;padding:20px;box-shadow:0 4px 16px rgba(0,0,0,0.3);margin-bottom:20px;border:1px solid var(--border)}
        .header{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:20px}
        .header h2{margin:0;color:var(--cyan-light)}
        .summary{display:flex;gap:20px;align-items:center;flex-wrap:wrap}
        .summary span{font-size:0.95rem;color:var(--muted)}
        .total{color:var(--cyan-light)}
        .paid-amount{color:var(--cyan-main);font-weight:500}

        .list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:10px}
        
        .item{
          display:flex;
          justify-content:space-between;
          align-items:center;
          padding:14px;
          background:var(--bg-dark);
          border-radius:8px;
          border:2px solid var(--border);
          transition:all 0.2s ease;
        }

        .item:hover{border-color:var(--cyan-main);box-shadow:0 2px 8px rgba(95,169,160,0.15)}

        .item.paid{background:rgba(95,169,160,0.1);border-color:var(--cyan-main)}

        .item.inactive{opacity:0.5;background:#0f2522}

        .item.paid .strikethrough{
          text-decoration:line-through;
          color:var(--muted);
        }

        .info{flex:1}
        .info h3{margin:0 0 4px 0;font-size:1.05rem;color:var(--cyan-light)}
        .meta{font-size:0.85rem;color:var(--muted)}

        .controls{display:flex;gap:12px;align-items:center}

        .checkbox{
          display:flex;
          align-items:center;
          gap:6px;
          cursor:pointer;
          user-select:none;
        }

        .checkbox input{
          width:18px;
          height:18px;
          cursor:pointer;
          accent-color:var(--cyan-main);
          margin:0;
          padding:0;
          border:2px solid var(--border);
          background:var(--bg-dark);
        }

        .check-label{font-size:0.9rem;color:var(--muted);cursor:pointer}

        @media(max-width:640px){
          .item{flex-direction:column;align-items:flex-start}
          .controls{width:100%;margin-top:10px;justify-content:space-between}
        }
      `}</style>
    </section>
  )
}
