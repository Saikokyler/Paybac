import { useMemo, useState } from "react";
import { Header } from "./Header";
import { KpiCards } from "./KpiCards";
import { FlowChart } from "./FlowChart";
import { CategoryBreakdown } from "./CategoryBreakdown";
import { RecurringList } from "./RecurringList";
import { MovementsTable } from "./MovementsTable";
import { NewMovementPanel, type NewMovementInput } from "./NewMovementPanel";
import { byCategory, computeSummary, isPaid, weeklyFlow } from "@/lib/finance/calc";
import { monthKey, shiftMonth } from "@/lib/finance/format";
import { CURRENT_MONTH, MOCK_MOVEMENTS, MOCK_RECURRING, TODAY_DAY } from "@/lib/finance/mock-data";
import type { Currency, Movement, MovementFilter, RecurringPayment } from "@/lib/finance/types";

const uid = () => Math.random().toString(36).slice(2, 10);
const pad = (n: number) => String(n).padStart(2, "0");

export function FinanceDashboard() {
  const [movements, setMovements] = useState<Movement[]>(MOCK_MOVEMENTS);
  const [recurring, setRecurring] = useState<RecurringPayment[]>(MOCK_RECURRING);
  const [month, setMonth] = useState(CURRENT_MONTH);
  const [currency, setCurrency] = useState<Currency>("ARS");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<MovementFilter>("all");
  const [panelOpen, setPanelOpen] = useState(false);

  const summary = useMemo(
    () => computeSummary(movements, recurring, month, shiftMonth(month, -1)),
    [movements, recurring, month]
  );
  const flow = useMemo(() => weeklyFlow(summary.inMonth, month), [summary.inMonth, month]);
  const categories = useMemo(() => byCategory(summary.inMonth), [summary.inMonth]);
  const recurringItems = useMemo(
    () => recurring.map((r) => ({ ...r, paid: isPaid(r, movements, month) })),
    [recurring, movements, month]
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return summary.inMonth
      .filter((m) => {
        if (filter === "income" && m.type !== "income") return false;
        if (filter === "expense" && m.type !== "expense") return false;
        if (filter === "recurring" && !m.recurring) return false;
        return !q || m.description.toLowerCase().includes(q);
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }, [summary.inMonth, query, filter]);

  const togglePaid = (id: string) => {
    const r = recurring.find((x) => x.id === id);
    if (!r) return;
    if (isPaid(r, movements, month)) {
      setMovements((ms) => ms.filter((m) => !(m.recurringId === id && monthKey(m.date) === month)));
    } else {
      setMovements((ms) => [
        ...ms,
        {
          id: uid(), type: "expense", description: r.name, amount: r.amount, category: r.category,
          date: `${month}-${pad(r.day)}`, recurring: true, recurringId: id,
        },
      ]);
    }
  };

  const addMovement = (input: NewMovementInput) => {
    const id = uid();
    let recurringId: string | undefined;
    if (input.recurring && input.type === "expense") {
      recurringId = `r-${id}`;
      const day = Math.min(28, Number(input.date.slice(8, 10)));
      setRecurring((rs) => [...rs, { id: recurringId!, name: input.description, day, amount: input.amount, category: input.category }]);
    }
    setMovements((ms) => [...ms, { id, ...input, recurringId }]);
    // Jump to the month of the new record so it is visible immediately.
    setMonth(monthKey(input.date));
    setPanelOpen(false);
  };

  const defaultDate = month === CURRENT_MONTH ? `${month}-${pad(TODAY_DAY)}` : `${month}-01`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 p-6">
        <Header
          month={month}
          onMonthChange={(d) => setMonth((m) => shiftMonth(m, d))}
          currency={currency}
          onCurrencyChange={setCurrency}
          onNew={() => setPanelOpen(true)}
        />
        <KpiCards s={summary} currency={currency} />
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7"><FlowChart data={flow} currency={currency} /></div>
          <div className="lg:col-span-5"><CategoryBreakdown data={categories} currency={currency} /></div>
        </div>
        <RecurringList
          items={recurringItems}
          currency={currency}
          today={month === CURRENT_MONTH ? TODAY_DAY : null}
          onTogglePaid={togglePaid}
        />
        <MovementsTable
          movements={visible}
          currency={currency}
          query={query}
          onQueryChange={setQuery}
          filter={filter}
          onFilterChange={setFilter}
          onDelete={(id) => setMovements((ms) => ms.filter((m) => m.id !== id))}
        />
      </div>
      {panelOpen && (
        <NewMovementPanel currency={currency} defaultDate={defaultDate} onClose={() => setPanelOpen(false)} onSubmit={addMovement} />
      )}
    </div>
  );
}
