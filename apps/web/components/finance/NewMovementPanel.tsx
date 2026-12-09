import { useEffect, useState } from "react";
import { Icon } from "./Icon";
import { CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/finance/categories";
import { cn } from "@/lib/finance/cn";
import { fromDisplay } from "@/lib/finance/format";
import type { CategoryId, Currency, MovementType } from "@/lib/finance/types";

export interface NewMovementInput {
  type: MovementType;
  description: string;
  /** ARS */
  amount: number;
  category: CategoryId;
  date: string;
  recurring: boolean;
}

interface Props {
  currency: Currency;
  defaultDate: string;
  onClose: () => void;
  onSubmit: (input: NewMovementInput) => void;
}

const field =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-slate-400 focus:outline-none";

/** Mount only while open; state resets on every open. */
export function NewMovementPanel({ currency, defaultDate, onClose, onSubmit }: Props) {
  const [type, setType] = useState<MovementType>("expense");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<CategoryId>("food");
  const [date, setDate] = useState(defaultDate);
  const [recurring, setRecurring] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const categories = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const value = parseFloat(amount.replace(",", "."));
  const valid = Number.isFinite(value) && value > 0 && /^\d{4}-\d{2}-\d{2}$/.test(date);

  const changeType = (t: MovementType) => {
    setType(t);
    setCategory(t === "expense" ? "food" : "salary");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) return;
    onSubmit({
      type,
      description: description.trim() || CATEGORIES[category].label,
      amount: Math.round(fromDisplay(value, currency)),
      category,
      date,
      recurring,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-slate-900/30" onClick={onClose} />
      <form
        onSubmit={submit}
        role="dialog"
        aria-label="Nuevo movimiento"
        className="relative flex h-full w-full max-w-md flex-col gap-6 overflow-y-auto bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">Nuevo movimiento</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100">
            <Icon name="x" />
          </button>
        </div>

        <div className="grid grid-cols-2 rounded-lg bg-slate-100 p-1">
          {(["expense", "income"] as const).map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => changeType(t)}
              className={cn(
                "rounded-md py-1.5 text-sm font-medium transition-colors",
                type === t ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"
              )}
            >
              {t === "expense" ? "Gasto" : "Ingreso"}
            </button>
          ))}
        </div>

        <label className="block">
          <span className="text-xs text-slate-500">Monto ({currency})</span>
          <input
            autoFocus
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.,]/g, ""))}
            placeholder="0"
            className="mt-1 w-full border-b border-slate-200 bg-transparent pb-2 text-3xl font-semibold tabular-nums tracking-tight text-slate-900 placeholder:text-slate-300 focus:border-slate-900 focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="text-xs text-slate-500">Descripción</span>
          <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ej. Supermercado" className={cn(field, "mt-1")} />
        </label>

        <div>
          <span className="text-xs text-slate-500">Categoría</span>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {categories.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-lg border px-2 py-3 text-xs transition-colors",
                  category === c ? "border-slate-900 text-slate-900" : "border-slate-200 text-slate-500 hover:border-slate-300"
                )}
              >
                <Icon name={CATEGORIES[c].icon} className="h-5 w-5" />
                {CATEGORIES[c].label}
              </button>
            ))}
          </div>
        </div>

        <label className="block">
          <span className="text-xs text-slate-500">Fecha</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={cn(field, "mt-1 tabular-nums tracking-tight")} />
        </label>

        <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
          <div>
            <p className="text-sm font-medium text-slate-900">Recurrente mensual</p>
            <p className="text-xs text-slate-500">
              {type === "expense" ? "Se agrega a tus pagos fijos" : "Se marca como ingreso mensual"}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={recurring}
            onClick={() => setRecurring((r) => !r)}
            className={cn("relative h-6 w-11 rounded-full transition-colors", recurring ? "bg-indigo-600" : "bg-slate-200")}
          >
            <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all", recurring ? "left-[22px]" : "left-0.5")} />
          </button>
        </div>

        <button
          type="submit"
          disabled={!valid}
          className="mt-auto rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Guardar movimiento
        </button>
      </form>
    </div>
  );
}
