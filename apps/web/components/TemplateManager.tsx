import { useState } from "react"
import { uid } from "../lib/uid"
import { CATEGORIES, type ExpenseCategory } from "../lib/categories"
import CategoryDot from "./CategoryDot"
import type { ExpenseTemplate } from "../lib/types"

type Props = { templates: ExpenseTemplate[]; onSave: (t: ExpenseTemplate[]) => void }

const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sab"]

export default function TemplateManager({ templates, onSave }: Props){
  const [show, setShow] = useState(false)
  const [name, setName] = useState("")
  const [amount, setAmount] = useState("")
  const [frequency, setFrequency] = useState<"monthly" | "start_of_month" | "weekly">("monthly")
  const [dayOfWeek, setDayOfWeek] = useState(1) // lunes por defecto
  const [category, setCategory] = useState<ExpenseCategory>("otros")
  const [editId, setEditId] = useState<string | null>(null)

  function resetForm() {
    setName("")
    setAmount("")
    setFrequency("monthly")
    setDayOfWeek(1)
    setCategory("otros")
  }

  function submit(e: React.FormEvent){
    e.preventDefault()
    if(!name.trim() || !amount.trim()) return alert("Nombre y monto obligatorios")
    const num = Number(amount)
    if(!Number.isFinite(num) || num < 0 || num > Number.MAX_SAFE_INTEGER / 100) return alert("Monto inválido")

    if(editId){
      const updated = templates.map(t => t.id === editId ? {
        ...t,
        name: name.trim(),
        amount: Math.round(num*100)/100,
        frequency,
        dayOfWeek: frequency === "weekly" ? dayOfWeek : undefined,
        category,
      } : t)
      onSave(updated)
      setEditId(null)
    } else {
      const template: ExpenseTemplate = {
        id: uid(),
        name: name.trim(),
        amount: Math.round(num*100)/100,
        frequency,
        dayOfWeek: frequency === "weekly" ? dayOfWeek : undefined,
        category,
        createdAt: new Date().toISOString()
      }
      onSave([...templates, template])
    }
    resetForm()
  }

  function startEdit(t: ExpenseTemplate){
    setEditId(t.id)
    setName(t.name)
    setAmount(String(t.amount))
    setFrequency(t.frequency)
    setDayOfWeek(t.dayOfWeek ?? 1)
    setCategory(t.category)
    setShow(true)
  }

  function remove(id: string){
    if(confirm("Eliminar plantilla?")) onSave(templates.filter(t => t.id !== id))
  }

  function formatFreq(t: ExpenseTemplate) {
    if(t.frequency === "weekly") return `Cada ${DAYS[t.dayOfWeek ?? 0]}`
    if(t.frequency === "monthly") return "Mensual"
    return "Inicio de mes"
  }

  function categoryMeta(t: ExpenseTemplate) {
    return CATEGORIES.find(c => c.id === t.category) ?? CATEGORIES[CATEGORIES.length - 1]
  }

  return (
    <section className="card">
      <div className="header">
        <h2>Plantilla estándar</h2>
        <button onClick={() => { setShow(!show); setEditId(null); resetForm() }} className="secondary">
          {show ? "Cerrar" : "Editar plantilla"}
        </button>
      </div>

      {show && (
        <form onSubmit={submit} className="form">
          <fieldset>
            <label htmlFor="tname">Nombre</label>
            <input id="tname" value={name} onChange={e=>setName(e.target.value)} required />
          </fieldset>
          <fieldset>
            <label htmlFor="tamount">Monto</label>
            <input id="tamount" value={amount} onChange={e=>setAmount(e.target.value)} inputMode="decimal" required />
          </fieldset>
          <fieldset>
            <label htmlFor="tcategory">Categoría</label>
            <select id="tcategory" value={category} onChange={e=>setCategory(e.target.value as ExpenseCategory)}>
              {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </fieldset>
          <fieldset>
            <label htmlFor="tfreq">Frecuencia</label>
            <select id="tfreq" value={frequency} onChange={e=>setFrequency(e.target.value as any)}>
              <option value="monthly">Mensual</option>
              <option value="start_of_month">Inicio de mes</option>
              <option value="weekly">Cada semana</option>
            </select>
          </fieldset>
          {frequency === "weekly" && (
            <fieldset>
              <label htmlFor="tdow">Día</label>
              <select id="tdow" value={dayOfWeek} onChange={e=>setDayOfWeek(Number(e.target.value))}>
                {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
              </select>
            </fieldset>
          )}
          <button type="submit">{editId ? "Actualizar" : "Agregar"}</button>
        </form>
      )}

      <div className="list">
        {templates.map(t => (
          <div key={t.id} className="item">
            <div className="item-info">
              <CategoryDot color={categoryMeta(t).color} size={12} />
              <div>
                <strong>{t.name}</strong>
                <div className="meta">${t.amount.toFixed(2)} · {formatFreq(t)}</div>
              </div>
            </div>
            <div className="actions">
              <button onClick={() => startEdit(t)} className="secondary small">Editar</button>
              <button onClick={() => remove(t.id)} className="danger small">Eliminar</button>
            </div>
          </div>
        ))}
        {templates.length === 0 && <p className="empty">Todavía no agregaste ningún gasto.</p>}
      </div>

      <style jsx>{`
        .card{background:var(--card-bg);border-radius:12px;padding:22px;margin-bottom:20px;border:1px solid var(--border)}
        .header{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px}
        .header h2{margin:0;color:var(--fg);font-size:1.05rem;font-weight:600}
        .form{display:grid;grid-template-columns:repeat(3, 1fr);gap:12px;align-items:end;margin-bottom:16px}
        .form fieldset{border:0;padding:0;margin:0;display:flex;flex-direction:column}
        .list{display:flex;flex-direction:column;gap:8px}
        .item{display:flex;justify-content:space-between;align-items:center;padding:12px;background:var(--bg-dark);border-radius:10px;border:1px solid var(--border);flex-wrap:wrap;gap:10px}
        .item-info{display:flex;align-items:center;gap:12px}
        .item strong{color:var(--fg)}
        .meta{font-size:0.85rem;color:var(--muted);margin-top:4px}
        .actions{display:flex;gap:6px}
        .actions .small{padding:6px 12px;font-size:0.85rem}
        .empty{color:var(--muted);text-align:center;padding:16px 0}
        @media(max-width:640px){.form{grid-template-columns:1fr;gap:8px}}
      `}</style>
    </section>
  )
}
