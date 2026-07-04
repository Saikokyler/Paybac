import { useState } from "react"
import { uid } from "../lib/uid"
import type { ExpenseTemplate } from "../lib/types"

type Props = { templates: ExpenseTemplate[]; onSave: (t: ExpenseTemplate[]) => void }

const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sab"]

export default function TemplateManager({ templates, onSave }: Props){
  const [show, setShow] = useState(false)
  const [name, setName] = useState("")
  const [amount, setAmount] = useState("")
  const [frequency, setFrequency] = useState<"monthly" | "start_of_month" | "weekly">("monthly")
  const [dayOfWeek, setDayOfWeek] = useState(1) // lunes por defecto
  const [editId, setEditId] = useState<string | null>(null)

  function submit(e: React.FormEvent){
    e.preventDefault()
    if(!name || !amount) return alert("Nombre y monto obligatorios")
    const num = Number(amount)
    if(Number.isNaN(num)) return alert("Monto inválido")

    if(editId){
      const updated = templates.map(t => t.id === editId ? { 
        ...t, 
        name: name.trim(), 
        amount: Math.round(num*100)/100, 
        frequency,
        dayOfWeek: frequency === "weekly" ? dayOfWeek : undefined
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
        createdAt: new Date().toISOString()
      }
      onSave([...templates, template])
    }
    setName("")
    setAmount("")
    setFrequency("monthly")
    setDayOfWeek(1)
  }

  function startEdit(t: ExpenseTemplate){
    setEditId(t.id)
    setName(t.name)
    setAmount(String(t.amount))
    setFrequency(t.frequency)
    setDayOfWeek(t.dayOfWeek ?? 1)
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

  return (
    <section className="card">
      <div className="header">
        <h2>Plantilla estándar</h2>
        <button onClick={() => { setShow(!show); setEditId(null); setName(""); setAmount(""); setFrequency("monthly"); setDayOfWeek(1) }} className="secondary">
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
          <button type="submit" style={{gridColumn: frequency === "weekly" ? "auto" : "auto"}}>{editId ? "Actualizar" : "Agregar"}</button>
        </form>
      )}

      <div className="list">
        {templates.map(t => (
          <div key={t.id} className="item">
            <div>
              <strong>{t.name}</strong>
              <div className="meta">${t.amount.toFixed(2)} - {formatFreq(t)}</div>
            </div>
            <div className="actions">
              <button onClick={() => startEdit(t)} className="secondary" style={{padding:"6px 12px"}}>Editar</button>
              <button onClick={() => remove(t.id)} style={{padding:"6px 12px",background:"#7a4a4a"}}>Eliminar</button>
            </div>
          </div>
        ))}
      </div>

      <style jsx>{`
        .card{background:var(--card-bg);border-radius:12px;padding:20px;box-shadow:0 4px 16px rgba(0,0,0,0.3);margin-bottom:20px;border:1px solid var(--border)}
        .header{display:flex;justify-content:space-between;align-items:center;margin-bottom:16px}
        .header h2{margin:0;color:var(--cyan-light)}
        .form{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;align-items:end;margin-bottom:16px}
        .form fieldset{border:0;padding:0;margin:0;display:flex;flex-direction:column}
        .form button{grid-column:auto}
        .list{display:flex;flex-direction:column;gap:8px}
        .item{display:flex;justify-content:space-between;align-items:center;padding:12px;background:var(--bg-dark);border-radius:8px;border:1px solid var(--border)}
        .item strong{color:var(--cyan-light)}
        .meta{font-size:0.85rem;color:var(--muted);margin-top:4px}
        .actions{display:flex;gap:6px}
        @media(max-width:640px){.form{grid-template-columns:1fr;gap:8px} .form button{grid-column:1/-1}}
      `}</style>
    </section>
  )
}
