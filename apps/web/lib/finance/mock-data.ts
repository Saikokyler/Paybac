// Temporary demo data. Replace with real persistence.
import type { Movement, RecurringPayment } from "./types";
import { shiftMonth } from "./format";

export const CURRENT_MONTH = (() => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
})();
export const TODAY_DAY = new Date().getDate();

const d = (day: number, month = CURRENT_MONTH) => `${month}-${String(day).padStart(2, "0")}`;
const prev = shiftMonth(CURRENT_MONTH, -1);

export const MOCK_RECURRING: RecurringPayment[] = [
  { id: "r1", name: "Alquiler", day: 5, amount: 420000, category: "housing" },
  { id: "r2", name: "Internet", day: 10, amount: 28500, category: "services" },
  { id: "r3", name: "Spotify + Netflix", day: 15, amount: 19800, category: "leisure" },
  { id: "r4", name: "Prepaga", day: 20, amount: 145000, category: "health" },
  { id: "r5", name: "Electricidad", day: 26, amount: 36400, category: "services" },
];

export const MOCK_MOVEMENTS: Movement[] = [
  { id: "m1", type: "income", description: "Sueldo mensual", amount: 1350000, category: "salary", date: d(1), recurring: true },
  { id: "m2", type: "income", description: "Proyecto web cliente", amount: 380000, category: "freelance", date: d(12), recurring: false },
  { id: "m3", type: "income", description: "Diseño de logo", amount: 120000, category: "freelance", date: d(18), recurring: false },
  { id: "m4", type: "expense", description: "Alquiler", amount: 420000, category: "housing", date: d(5), recurring: true, recurringId: "r1" },
  { id: "m5", type: "expense", description: "Internet", amount: 28500, category: "services", date: d(10), recurring: true, recurringId: "r2" },
  { id: "m6", type: "expense", description: "Supermercado Coto", amount: 96300, category: "food", date: d(3), recurring: false },
  { id: "m7", type: "expense", description: "Verdulería", amount: 24700, category: "food", date: d(9), recurring: false },
  { id: "m8", type: "expense", description: "Carga SUBE", amount: 18000, category: "transport", date: d(4), recurring: false },
  { id: "m9", type: "expense", description: "Nafta", amount: 52000, category: "transport", date: d(14), recurring: false },
  { id: "m10", type: "expense", description: "Cine y cena", amount: 47500, category: "leisure", date: d(16), recurring: false },
  { id: "m11", type: "expense", description: "Farmacia", amount: 21900, category: "health", date: d(20), recurring: false },
  { id: "m12", type: "expense", description: "Supermercado Carrefour", amount: 78400, category: "food", date: d(22), recurring: false },
  // Previous month (for variation comparison)
  { id: "p1", type: "income", description: "Sueldo mensual", amount: 1250000, category: "salary", date: d(1, prev), recurring: true },
  { id: "p2", type: "income", description: "Proyecto freelance", amount: 300000, category: "freelance", date: d(15, prev), recurring: false },
  { id: "p3", type: "expense", description: "Alquiler", amount: 400000, category: "housing", date: d(5, prev), recurring: true, recurringId: "r1" },
];
