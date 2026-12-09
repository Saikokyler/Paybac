import { Card, CardTitle } from "./Card";
import { Icon } from "./Icon";
import { CATEGORIES } from "@/lib/finance/categories";
import { cn } from "@/lib/finance/cn";
import { formatMoney } from "@/lib/finance/format";
import type { Currency, RecurringPayment } from "@/lib/finance/types";

interface Props {
  items: Array<RecurringPayment & { paid: boolean }>;
  currency: Currency;
  /** Day of the month considered "today"; null when viewing a non-current month. */
  today: number | null;
  onTogglePaid: (id: string) => void;
}

const DUE_SOON_DAYS = 5;

export function RecurringList({ items, currency, today, onTogglePaid }: Props) {
  return (
    <Card>
      <CardTitle>Pagos recurrentes</CardTitle>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {items.map((r) => {
          const dueSoon = !r.paid && today !== null && r.day - today <= DUE_SOON_DAYS;
          return (
            <div key={r.id} className="flex flex-col gap-3 rounded-lg border border-slate-200/80 p-4">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-50 text-indigo-700">
                  <Icon name={CATEGORIES[r.category].icon} className="h-3.5 w-3.5" />
                </span>
                <p className="truncate text-sm font-medium text-slate-900">{r.name}</p>
              </div>
              <div>
                <p className="text-lg font-semibold tabular-nums tracking-tight text-slate-900">{formatMoney(r.amount, currency)}</p>
                <p className={cn("text-xs tabular-nums tracking-tight", dueSoon ? "text-rose-600" : "text-slate-500")}>
                  Vence el día {r.day}
                </p>
              </div>
              <button
                onClick={() => onTogglePaid(r.id)}
                aria-pressed={r.paid}
                title={r.paid ? "Deshacer pago" : "Marcar como pagado"}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                  r.paid
                    ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                    : dueSoon
                    ? "bg-rose-50 text-rose-700 hover:bg-rose-100"
                    : "border border-slate-200 text-slate-900 hover:bg-slate-50"
                )}
              >
                {r.paid && <Icon name="check" className="h-3.5 w-3.5" />}
                {r.paid ? "Pagado" : "Marcar pagado"}
              </button>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
