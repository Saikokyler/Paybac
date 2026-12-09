import { useState } from "react"
import { uid } from "../lib/uid"
import { CATEGORIES, type ExpenseCategory } from "../lib/categories"
import type { ExpenseTemplate } from "../lib/types"

type Props = { onAdd: (t: ExpenseTemplate) => void; onClose: () => void }

export default function QuickAddForm({ onAdd, onClose }: Props) {
  const [name, setName] = useState("")
  const [amount, setAmount] = useState("")
  const [frequency, setFrequency] = useState<"monthly" | "weekly">("monthly")
  const [dayOfWeek, setDayOfWeek] = useState(1)
  const [category, setCategory] = useState<ExpenseCategory>("otros")

  const DAYS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sab"]

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !amount.trim()) return alert("Nombre y monto obligatorios")
    const num = Number(amount)
    if (!Number.isFinite(num) || num < 0 || num > Number.MAX_SAFE_INTEGER / 100) return alert("Monto inválido")

    onAdd({
      id: uid(),
      name: name.trim(),
      amount: Math.round(num * 100) / 100,
      frequency,
      dayOfWeek: frequency === "weekly" ? dayOfWeek : undefined,
      category,
      createdAt: new Date().toISOString(),
    })

    setName("")
    setAmount("")
    setFrequency("monthly")
    setDayOfWeek(1)
    setCategory("otros")
    onClose()
  }

  return (
    <form onSubmit={submit} className="form">
      <fieldset>
        <label htmlFor="qaname">Nombre</label>
        <input
          id="qaname"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej: Guitarra, Cine..."
          required
        />
      </fieldset>
      <fieldset>
        <label htmlFor="qaamount">Monto</label>
        <input
          id="qaamount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          inputMode="decimal"
          placeholder="12.50"
          required
        />
      </fieldset>
      <fieldset>
        <label htmlFor="qacategory">Categoría</label>
        <select id="qacategory" value={category} onChange={e => setCategory(e.target.value as ExpenseCategory)}>
          {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </fieldset>
      <fieldset>
        <label htmlFor="qafreq">Tipo</label>
        <select id="qafreq" value={frequency} onChange={e => setFrequency(e.target.value as any)}>
          <option value="monthly">Mensual</option>
          <option value="weekly">Cada semana</option>
        </select>
      </fieldset>
      {frequency === "weekly" && (
        <fieldset>
          <label htmlFor="qaday">Día</label>
          <select id="qaday" value={dayOfWeek} onChange={e => setDayOfWeek(Number(e.target.value))}>
            {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
          </select>
        </fieldset>
      )}
      <button type="submit">Agregar</button>
      <button type="button" onClick={onClose} className="secondary">
        Cancelar
      </button>

      <style jsx>{`
        .form {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
          padding: 16px;
          background: var(--card-bg);
          border-radius: 12px;
          border: 1px solid var(--border);
          flex-wrap: wrap;
          align-items: flex-end;
        }
        fieldset {
          border: 0;
          padding: 0;
          margin: 0;
          flex: 1;
          min-width: 140px;
          display: flex;
          flex-direction: column;
        }
        label {
          font-size: 0.9rem;
          margin-bottom: 4px;
        }
        button {
          align-self: flex-end;
        }
        @media (max-width: 640px) {
          .form {
            flex-direction: column;
            align-items: stretch;
          }
          fieldset {
            min-width: auto;
          }
          button {
            align-self: stretch;
          }
        }
      `}</style>
    </form>
  )
}
