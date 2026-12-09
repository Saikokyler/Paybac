import { useEffect, useState } from "react"
import { useRouter } from "next/router"
import TemplateManager from "../components/TemplateManager"
import MonthlySummary from "../components/MonthlySummary"
import Calendar from "../components/Calendar"
import DayDetails from "../components/DayDetails"
import QuickAddForm from "../components/QuickAddForm"
import Statistics from "../components/Statistics"
import { BarChartIcon, CalendarIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon } from "../components/icons"
import { expandMonthlyExpenses, toLocalDateKey } from "../lib/expenses"
import type { ExpenseTemplate, MonthlyExpenseState } from "../lib/types"

interface SessionUser {
  id: string
  email: string
  name?: string
}

type AppData = {
  templates: ExpenseTemplate[]
  monthState: MonthlyExpenseState
}

function monthKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, "0")
  return `${y}-${m}`
}

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState<SessionUser | null>(null)
  const [templates, setTemplates] = useState<ExpenseTemplate[]>([])
  const [current, setCurrent] = useState(new Date())
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [monthState, setMonthState] = useState<MonthlyExpenseState>({})
  const [selectedDate, setSelectedDate] = useState<string>("")
  const [view, setView] = useState<"resumen" | "estadisticas">("resumen")
  const [loading, setLoading] = useState(true)
  const [dataReady, setDataReady] = useState(false)
  const [saveError, setSaveError] = useState("")

  useEffect(() => {
    setSelectedDate(toLocalDateKey(new Date()))

    let cancelled = false

    async function loadInitial() {
      try {
        const [sessionRes, dataRes] = await Promise.all([
          fetch("/api/session"),
          fetch("/api/app-data"),
        ])

        if (!sessionRes.ok) {
          router.replace("/auth")
          return
        }

        const sessionData = await sessionRes.json()
        const appData = (await dataRes.json()) as AppData

        if (cancelled) return

        setUser(sessionData)
        if (dataRes.ok) {
          setTemplates(appData.templates)
          setMonthState(appData.monthState)
        } else {
          setSaveError("No se pudieron cargar los datos guardados.")
        }
      } catch (error) {
        console.error("Error cargando datos iniciales:", error)
        if (!cancelled) setSaveError("No se pudo conectar con el servidor.")
      } finally {
        if (!cancelled) {
          setDataReady(true)
          setLoading(false)
        }
      }
    }

    loadInitial()

    return () => {
      cancelled = true
    }
  }, [router])

  useEffect(() => {
    if (!dataReady) return

    const timeout = window.setTimeout(async () => {
      try {
        const res = await fetch("/api/app-data", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ templates, monthState }),
        })

        const data = await res.json()
        if (!res.ok) {
          throw new Error(data.error || "Error guardando datos")
        }

        setSaveError("")
      } catch (error) {
        console.error("Error saving server data:", error)
        setSaveError("No se pudieron guardar los últimos cambios.")
      }
    }, 400)

    return () => window.clearTimeout(timeout)
  }, [templates, monthState, dataReady])

  const key = monthKey(current)
  const monthData = monthState[key] || { paid: {}, active: {} }
  const monthlyExpenses = expandMonthlyExpenses(templates, key, monthData.paid, monthData.active)

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" })
    router.push("/")
  }

  if (loading) {
    return <div className="loading">Cargando tu presupuesto...</div>
  }

  function addTemplate(t: ExpenseTemplate) {
    setTemplates((prev) => [...prev, t])
  }

  function saveTemplatesList(updated: ExpenseTemplate[]) {
    setTemplates(updated)
  }

  function togglePaid(id: string) {
    setMonthState((prev) => ({
      ...prev,
      [key]: {
        ...monthData,
        paid: { ...monthData.paid, [id]: !monthData.paid[id] },
      },
    }))
  }

  function toggleActive(id: string) {
    setMonthState((prev) => ({
      ...prev,
      [key]: {
        ...monthData,
        active: { ...monthData.active, [id]: monthData.active[id] !== false ? false : true },
      },
    }))
  }

  function go(delta: number) {
    const nextMonth = new Date(current.getFullYear(), current.getMonth() + delta, 1)
    const selectedDay = Number(selectedDate.slice(-2)) || 1
    const lastDay = new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate()
    const nextSelectedDate = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), Math.min(selectedDay, lastDay))

    setCurrent(nextMonth)
    setSelectedDate(toLocalDateKey(nextSelectedDate))
  }

  return (
    <main className="container">
      <header className="header">
        <div className="title-section">
          <h1>Paybac</h1>
          <p className="subtitle">Gestiona tu presupuesto con calma</p>
        </div>
        <div className="user-info">
          <span>{user?.name || user?.email}</span>
          <button onClick={handleLogout} className="secondary logout-btn">Cerrar sesión</button>
        </div>
      </header>

      <section className="card month-nav">
        <button onClick={() => go(-1)} aria-label="Mes anterior" className="secondary nav-btn">
          <ChevronLeftIcon size={16} /> Anterior
        </button>
        <div className="month-display">
          <strong>{current.toLocaleString("es-ES", { month: "long", year: "numeric" }).toUpperCase()}</strong>
        </div>
        <button onClick={() => go(1)} aria-label="Mes siguiente" className="secondary nav-btn">
          Siguiente <ChevronRightIcon size={16} />
        </button>
      </section>

      <MonthlySummary expenses={monthlyExpenses} />

      {saveError && <p className="save-error">{saveError}</p>}

      <div className="tabs">
        <button className={`tab ${view === "resumen" ? "active" : ""}`} onClick={() => setView("resumen")}>
          <CalendarIcon size={16} /> Resumen
        </button>
        <button className={`tab ${view === "estadisticas" ? "active" : ""}`} onClick={() => setView("estadisticas")}>
          <BarChartIcon size={16} /> Estadísticas
        </button>
      </div>

      {view === "resumen" ? (
        <>
          <TemplateManager templates={templates} onSave={saveTemplatesList} />

          {showQuickAdd && <QuickAddForm onAdd={addTemplate} onClose={() => setShowQuickAdd(false)} />}

          {!showQuickAdd && (
            <div style={{ marginBottom: "20px" }}>
              <button onClick={() => setShowQuickAdd(true)} className="secondary add-btn">
                <PlusIcon size={16} /> Agregar gasto rápido
              </button>
            </div>
          )}

          <div className="main-layout">
            <Calendar
              templates={templates}
              monthKey={key}
              paidMap={monthData.paid}
              activeMap={monthData.active}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />

            <DayDetails
              templates={templates}
              monthKey={key}
              paidMap={monthData.paid}
              activeMap={monthData.active}
              onTogglePaid={togglePaid}
              onToggleActive={toggleActive}
              selectedDate={selectedDate}
            />
          </div>
        </>
      ) : (
        <Statistics templates={templates} monthState={monthState} monthKey={key} />
      )}

      <style jsx>{`
        .loading {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--fg);
        }

        .container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 24px 16px 60px;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
          padding: 20px 0;
          border-bottom: 1px solid var(--border);
          flex-wrap: wrap;
          gap: 20px;
        }

        .title-section h1 {
          margin: 0 0 4px 0;
          color: var(--fg);
          font-size: 1.6rem;
        }

        .subtitle {
          color: var(--muted);
          margin: 0;
          font-size: 0.95rem;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 12px;
          color: var(--fg);
          font-size: 0.95rem;
        }

        .logout-btn {
          padding: 8px 16px;
          font-size: 0.9rem;
        }

        .card {
          background: var(--card-bg);
          border-radius: 12px;
          padding: 20px;
          margin-bottom: 20px;
          border: 1px solid var(--border);
        }

        .save-error {
          margin: 0 0 20px 0;
          padding: 12px 14px;
          background: rgba(217, 115, 115, 0.08);
          border: 1px solid var(--danger);
          border-radius: 10px;
          color: var(--danger);
        }

        .month-nav {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 20px;
        }

        .month-display {
          font-size: 1.05rem;
          font-weight: 600;
          color: var(--fg);
          min-width: 200px;
          text-align: center;
        }

        .nav-btn {
          padding: 8px 16px;
          font-size: 0.9rem;
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .add-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }

        .tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 20px;
        }

        .tab {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: transparent;
          color: var(--muted);
          border: 1.5px solid var(--border);
        }

        .tab:hover {
          color: var(--fg);
          border-color: var(--cyan-main);
        }

        .tab.active {
          background: var(--cyan-main);
          color: var(--bg-darker);
          border-color: var(--cyan-main);
        }

        .main-layout {
          display: grid;
          grid-template-columns: 400px 1fr;
          gap: 20px;
        }

        @media (max-width: 1024px) {
          .main-layout {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 640px) {
          .container {
            padding: 16px 12px;
          }

          .header {
            flex-direction: column;
            align-items: flex-start;
          }

          .title-section h1 {
            font-size: 1.5rem;
          }

          .month-nav {
            flex-direction: column;
            gap: 12px;
          }

          .month-display {
            min-width: auto;
          }
        }
      `}</style>
    </main>
  )
}
