import { Card } from "./Card";
import { Icon } from "./Icon";
import { CATEGORIES } from "@/lib/finance/categories";
import { cn } from "@/lib/finance/cn";
import { formatDate, formatMoney } from "@/lib/finance/format";
import type { Currency, Movement, MovementFilter } from "@/lib/finance/types";

const FILTERS: Array<{ id: MovementFilter; label: string }> = [
  { id: "all", label: "Todos" },
  { id: "income", label: "Ingresos" },
  { id: "expense", label: "Gastos" },
  { id: "recurring", label: "Recurrentes" },
];

interface Props {
  movements: Movement[];
  currency: Currency;
  query: string;
  onQueryChange: (q: string) => void;
  filter: MovementFilter;
  onFilterChange: (f: MovementFilter) => void;
  onDelete: (id: string) => void;
}

export function MovementsTable({ movements, currency, query, onQueryChange, filter, onFilterChange, onDelete }: Props) {
  return (
    <Card className="p-0 sm:p-0">
      <div className="flex flex-wrap items-center gap-3 p-6 pb-4">
        <div className="relative min-w-52 flex-1">
          <Icon name="search" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Buscar movimientos…"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-slate-400 focus:outline-none"
          />
        </div>
        <div className="flex gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => onFilterChange(f.id)}
              aria-pressed={filter === f.id}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                filter === f.id ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-500 hover:text-slate-900"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>
      {movements.length === 0 ? (
        <p className="border-t border-slate-100 py-12 text-center text-sm text-slate-500">No hay movimientos para mostrar.</p>
      ) : (
        <ul className="divide-y divide-slate-100 border-t border-slate-100">
          {movements.map((m) => {
            const income = m.type === "income";
            return (
              <li key={m.id} className="group flex items-center gap-4 px-6 py-3 hover:bg-slate-50/70">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <Icon name={CATEGORIES[m.category].icon} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{m.description}</p>
                  <p className="text-xs text-slate-500">
                    {CATEGORIES[m.category].label} · <span className="tabular-nums tracking-tight">{formatDate(m.date)}</span>
                  </p>
                </div>
                {m.recurring && (
                  <span className="hidden items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 sm:flex">
                    <Icon name="repeat" className="h-3 w-3" /> Mensual
                  </span>
                )}
                <span
                  className={cn(
                    "w-32 text-right text-sm font-medium tabular-nums tracking-tight",
                    income ? "text-emerald-600" : "text-slate-900"
                  )}
                >
                  {income ? "+" : "-"}
                  {formatMoney(m.amount, currency)}
                </span>
                <button
                  onClick={() => onDelete(m.id)}
                  aria-label={`Eliminar ${m.description}`}
                  className="rounded-md p-1.5 text-slate-500 opacity-0 transition-opacity hover:bg-rose-50 hover:text-rose-600 focus:opacity-100 group-hover:opacity-100"
                >
                  <Icon name="trash" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
