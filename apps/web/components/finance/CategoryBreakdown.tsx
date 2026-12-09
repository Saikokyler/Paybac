import { Card, CardTitle } from "./Card";
import { Icon } from "./Icon";
import { CATEGORIES } from "@/lib/finance/categories";
import { formatMoney, formatPercent } from "@/lib/finance/format";
import type { Currency } from "@/lib/finance/types";
import type { byCategory } from "@/lib/finance/calc";

export function CategoryBreakdown({ data, currency }: { data: ReturnType<typeof byCategory>; currency: Currency }) {
  return (
    <Card className="h-full">
      <CardTitle>Gastos por categoría</CardTitle>
      {data.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">Sin gastos este mes.</p>
      ) : (
        <ul className="space-y-4">
          {data.map(({ category, amount, pct }) => (
            <li key={category}>
              <div className="mb-1.5 flex items-center gap-2 text-sm">
                <Icon name={CATEGORIES[category].icon} className="h-4 w-4 text-slate-500" />
                <span className="flex-1 text-slate-900">{CATEGORIES[category].label}</span>
                <span className="tabular-nums tracking-tight text-slate-900">{formatMoney(amount, currency)}</span>
                <span className="w-10 text-right text-xs tabular-nums tracking-tight text-slate-500">{formatPercent(pct)}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100">
                <div className="h-2 rounded-full bg-slate-800 transition-all" style={{ width: `${pct}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
