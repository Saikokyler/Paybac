import { useEffect, useState } from "react"
import AuthForm from "../components/AuthForm"
import TemplateManager from "../components/TemplateManager"
import MonthlySummary from "../components/MonthlySummary"
import Calendar from "../components/Calendar"
import DayDetails from "../components/DayDetails"
import QuickAddForm from "../components/QuickAddForm"
import {
  loadTemplates,
  saveTemplates,
  loadExpenses,
  saveExpenses,
} from "../lib/storage"
import { expandMonthlyExpenses } from "../lib/expenses"
import type { ExpenseTemplate, MonthlyExpenseState } from "../lib/types"

interface AuthUser {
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

export default function Home() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [templates, setTemplates] = useState<ExpenseTemplate[]>([])
  const [current, setCurrent] = useState(new Date())
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [monthState, setMonthState] = useState<MonthlyExpenseState>({})
  const [selectedDate, setSelectedDate] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [dataReady, setDataReady] = useState(false)
  const [saveError, setSaveError] = useState("")

  useEffect(() => {
    try {
      const userStr = sessionStorage.getItem("user")
      if (userStr) {
        const u = JSON.parse(userStr)
        setUser(u)
      }
    } catch (e) {
      console.error("Error loading user from session:", e)
      sessionStorage.removeItem("user")
    }
    setLoading(false)
    const today = new Date().toISOString().slice(0, 10)
    setSelectedDate(today)
  }, [])

  useEffect(() => {
    if (!user) {
      setTemplates([])
      setMonthState({})
      setDataReady(false)
      return
    }

    let cancelled = false
    const currentUser = user

    async function loadUserData() {
      setLoading(true)
      setDataReady(false)
      setSaveError("")

      try {
        const res = await fetch(`/api/app-data?userId=${encodeURIComponent(currentUser.id)}`)
        const data = await res.json()

        if (!res.ok) {
          throw new Error(data.error || "Error cargando datos")
        }

        if (cancelled) return

        const serverData = data as AppData
        const localTemplates = loadTemplates(currentUser.id)
        const localMonthState = loadExpenses(currentUser.id)
        const serverHasData = serverData.templates.length > 0 || Object.keys(serverData.monthState).length > 0
        const localHasData = localTemplates.length > 0 || Object.keys(localMonthState).length > 0

        setTemplates(serverHasData || !localHasData ? serverData.templates : localTemplates)
        setMonthState(serverHasData || !localHasData ? serverData.monthState : localMonthState)
      } catch (error) {
        console.error("Error loading server data:", error)

        if (cancelled) return

        setSaveError("No se pudieron cargar los datos guardados. Se uso la copia local.")
        setTemplates(loadTemplates(currentUser.id))
        setMonthState(loadExpenses(currentUser.id))
      } finally {
        if (!cancelled) {
          setDataReady(true)
          setLoading(false)
        }
      }
    }

    loadUserData()

    return () => {
      cancelled = true
    }
  }, [user])

  useEffect(() => {
    if (!user || !dataReady) return

    const currentUser = user
    saveTemplates(templates, currentUser.id)
    saveExpenses(monthState, currentUser.id)
    const timeout = window.setTimeout(async () => {
      try {
        const res = await fetch("/api/app-data", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: currentUser.id, templates, monthState }),
        })

        const data = await res.json()
        if (!res.ok) {
          throw new Error(data.error || "Error guardando datos")
        }

        setSaveError("")
      } catch (error) {
        console.error("Error saving server data:", error)
        setSaveError("No se pudieron guardar los ultimos cambios.")
      }
    }, 300)

    return () => window.clearTimeout(timeout)
  }, [templates, monthState, user, dataReady])

  const key = monthKey(current)
  const monthData = monthState[key] || { paid: {}, active: {} }
  const monthlyExpenses = expandMonthlyExpenses(templates, key, monthData.paid, monthData.active)

  function handleLogout() {
    sessionStorage.removeItem("user")
    setUser(null)
    setTemplates([])
    setMonthState({})
  }

  if (loading) {
    return <div style={{ color: "var(--fg)", textAlign: "center", paddingTop: "50px" }}>Cargando...</div>
  }

  if (!user) {
    return <AuthForm onAuthSuccess={setUser} />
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
    const d = new Date(current)
    d.setMonth(d.getMonth() + delta)
    setCurrent(d)
  }

  return (
    <main className="container">
      <header className="header">
        <div className="title-section">
          <h1>Paybac</h1>
          <p className="subtitle">Gestiona tu presupuesto mensual</p>
        </div>
        <div className="user-info">
          <span>{user.name || user.email}</span>
          <button onClick={handleLogout} className="logout-btn">Cerrar sesión</button>
        </div>
      </header>

      <section className="card month-nav">
        <button onClick={() => go(-1)} aria-label="Mes anterior" className="nav-btn">
          Anterior
        </button>
        <div className="month-display">
          <strong>{current.toLocaleString("es-ES", { month: "long", year: "numeric" }).toUpperCase()}</strong>
        </div>
        <button onClick={() => go(1)} aria-label="Mes siguiente" className="nav-btn">
          Siguiente
        </button>
      </section>

      <MonthlySummary expenses={monthlyExpenses} />

      {saveError && <p className="save-error">{saveError}</p>}

      <TemplateManager templates={templates} onSave={saveTemplatesList} />

      {showQuickAdd && <QuickAddForm onAdd={addTemplate} onClose={() => setShowQuickAdd(false)} />}

      {!showQuickAdd && (
        <div style={{ marginBottom: "20px" }}>
          <button onClick={() => setShowQuickAdd(true)} className="secondary">
            Agregar gasto rápido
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

      <style jsx>{`
        .container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 24px 16px;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
          padding: 20px 0;
          border-bottom: 2px solid var(--border);
          flex-wrap: wrap;
          gap: 20px;
        }

        .title-section h1 {
          margin: 0 0 8px 0;
          background: linear-gradient(135deg, var(--cyan-light), var(--cyan-main));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          font-size: 2.2rem;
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
          background: var(--cyan-dark);
          color: var(--fg);
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 0.2s ease;
        }

        .logout-btn:hover {
          background: var(--cyan-main);
          color: var(--bg-dark);
        }

        .card {
          background: var(--card-bg);
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
          margin-bottom: 20px;
          border: 1px solid var(--border);
        }

        .save-error {
          margin: 0 0 20px 0;
          padding: 12px 14px;
          background: rgba(255, 100, 100, 0.12);
          border: 1px solid #ff6464;
          border-radius: 8px;
          color: #ffb4b4;
        }

        .month-nav {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 20px;
        }

        .month-display {
          font-size: 1.2rem;
          font-weight: 600;
          color: var(--cyan-light);
          min-width: 200px;
          text-align: center;
        }

        .nav-btn {
          padding: 8px 16px;
          font-size: 0.9rem;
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
