import type { CategoryId } from "./types";
import type { IconName } from "@/components/finance/Icon";

export const CATEGORIES: Record<CategoryId, { label: string; icon: IconName; kind: "income" | "expense" }> = {
  salary: { label: "Sueldo", icon: "briefcase", kind: "income" },
  freelance: { label: "Freelance", icon: "laptop", kind: "income" },
  housing: { label: "Vivienda", icon: "home", kind: "expense" },
  food: { label: "Comida", icon: "cart", kind: "expense" },
  transport: { label: "Transporte", icon: "car", kind: "expense" },
  services: { label: "Servicios", icon: "bolt", kind: "expense" },
  leisure: { label: "Ocio", icon: "ticket", kind: "expense" },
  health: { label: "Salud", icon: "heart", kind: "expense" },
  other: { label: "Otros", icon: "dots", kind: "expense" },
};

export const EXPENSE_CATEGORIES = (Object.keys(CATEGORIES) as CategoryId[]).filter((c) => CATEGORIES[c].kind === "expense");
export const INCOME_CATEGORIES = (Object.keys(CATEGORIES) as CategoryId[]).filter((c) => CATEGORIES[c].kind === "income");
