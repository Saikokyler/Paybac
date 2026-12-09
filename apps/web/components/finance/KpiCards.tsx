import type { ReactNode } from "react";
import { Card } from "./Card";
import { cn } from "@/lib/finance/cn";
import { formatMoney, formatPercent } from "@/lib/finance/format";
import type { Currency } from "@/lib/finance/types";
import type { computeSummary } from "@/lib/finance/calc";

type Summary = ReturnType<typeof computeSummary>;

function Kpi({ label, value, valueClass, footer }: { label: string; value: string; valueClass?: string; footer: ReactNode }) {
  return (
    <Card className="p-5 sm:p-6">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={cn("mt-2 text-2xl font-semibold tabular-nums tracking-tight text-slate-900", valueClass)}>{value}</p>
      <div className="mt-3 text-xs text-slate-500">{footer}</div>
    </Card>
  );
}

const badge = "rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums tracking-tight";

export function KpiCards({ s, currency }: { s: Summary; currency: Currency }) {
  const delta = s.incomeDelta;
  return (
    <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
      <Kpi
        label="Ingresos del mes"
        value={formatMoney(s.income, currency)}
        footer={
          delta === null ? (
            "Sin datos del mes anterior"
          ) : (
            <span className="flex items-center gap-1.5">
              <span className={cn(badge, delta >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700")}>
                {delta >= 0 ? "+" : ""}
                {formatPercent(delta)}
              </span>
              vs. mes anterior
            </span>
          )
        }
      />
      <Kpi
        label="Gastos ejecutados"
        value={formatMoney(s.expenses, currency)}
        footer={
          <span>
            <span className="font-medium tabular-nums tracking-tight text-slate-900">{formatPercent(s.consumed)}</span> del ingreso consumido
          </span>
        }
      />
      <Kpi
        label="Balance disponible real"
        value={formatMoney(s.balance, currency)}
        valueClass={s.balance >= 0 ? "text-emerald-600" : "text-rose-600"}
        footer="Tras gastos y fijos pendientes"
      />
      <Kpi
        label="Compromisos fijos"
        value={formatMoney(s.pendingAmount, currency)}
        footer={
          <span className="tabular-nums tracking-tight">
            {s.paidCount} de {s.paidCount + s.pendingCount} pagados
          </span>
        }
      />
    </div>
  );
}
