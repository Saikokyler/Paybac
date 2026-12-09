import { Card, CardTitle } from "./Card";
import { formatMoney } from "@/lib/finance/format";
import type { Currency } from "@/lib/finance/types";
import type { weeklyFlow } from "@/lib/finance/calc";

const CHART_HEIGHT = 200;

export function FlowChart({ data, currency }: { data: ReturnType<typeof weeklyFlow>; currency: Currency }) {
  const max = Math.max(1, ...data.flatMap((d) => [d.income, d.expense]));
  const h = (v: number) => (v > 0 ? Math.max(4, (v / max) * CHART_HEIGHT) : 0);

  return (
    <Card className="h-full">
      <CardTitle
        aside={
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-emerald-500" /> Ingresos</span>
            <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-rose-500" /> Gastos</span>
          </div>
        }
      >
        Flujo del mes
      </CardTitle>
      <div className="flex items-end gap-4 border-b border-slate-200/80" style={{ height: CHART_HEIGHT + 8 }}>
        {data.map((d) => (
          <div key={d.label} className="group relative flex flex-1 items-end justify-center gap-1.5 pb-0">
            <div className="w-full max-w-10 rounded-t-md bg-emerald-500/90 transition-opacity group-hover:opacity-100" style={{ height: h(d.income) }} />
            <div className="w-full max-w-10 rounded-t-md bg-rose-500/90 transition-opacity group-hover:opacity-100" style={{ height: h(d.expense) }} />
            <div
              role="tooltip"
              className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-lg group-hover:block"
            >
              <p className="mb-1 text-slate-400">Días {d.range}</p>
              <p className="tabular-nums tracking-tight">Ingresos: {formatMoney(d.income, currency)}</p>
              <p className="tabular-nums tracking-tight">Gastos: {formatMoney(d.expense, currency)}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-4">
        {data.map((d) => (
          <div key={d.label} className="flex-1 text-center text-xs text-slate-500">
            {d.label}
          </div>
        ))}
      </div>
    </Card>
  );
}
