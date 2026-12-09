import { Icon } from "./Icon";
import { cn } from "@/lib/finance/cn";
import { formatMonth } from "@/lib/finance/format";
import type { Currency } from "@/lib/finance/types";

interface Props {
  month: string;
  onMonthChange: (delta: number) => void;
  currency: Currency;
  onCurrencyChange: (c: Currency) => void;
  onNew: () => void;
}

export function Header({ month, onMonthChange, currency, onCurrencyChange, onNew }: Props) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">Finanzas</h1>
        <p className="text-sm text-slate-500">Ingresos, gastos y compromisos del mes</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-lg border border-slate-200/80 bg-white">
          <button aria-label="Mes anterior" onClick={() => onMonthChange(-1)} className="p-2 text-slate-500 hover:text-slate-900">
            <Icon name="chevronLeft" />
          </button>
          <span className="min-w-36 text-center text-sm font-medium tabular-nums tracking-tight text-slate-900">
            {formatMonth(month)}
          </span>
          <button aria-label="Mes siguiente" onClick={() => onMonthChange(1)} className="p-2 text-slate-500 hover:text-slate-900">
            <Icon name="chevronRight" />
          </button>
        </div>
        <div className="flex rounded-lg border border-slate-200/80 bg-white p-0.5" role="group" aria-label="Moneda">
          {(["ARS", "USD"] as const).map((c) => (
            <button
              key={c}
              onClick={() => onCurrencyChange(c)}
              aria-pressed={currency === c}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                currency === c ? "bg-slate-900 text-white" : "text-slate-500 hover:text-slate-900"
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <button
          onClick={onNew}
          className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          <Icon name="plus" /> Nuevo movimiento
        </button>
      </div>
    </header>
  );
}
