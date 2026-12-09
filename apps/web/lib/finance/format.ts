import type { Currency } from "./types";

/** Fixed demo rate (ARS per 1 USD). Replace with a real source later. */
export const USD_RATE = 1200;

const LOCALE = "es-AR";

const moneyFmt: Record<Currency, Intl.NumberFormat> = {
  ARS: new Intl.NumberFormat(LOCALE, { style: "currency", currency: "ARS", maximumFractionDigits: 0 }),
  USD: new Intl.NumberFormat(LOCALE, { style: "currency", currency: "USD", maximumFractionDigits: 0 }),
};
const percentFmt = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const dateFmt = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short", timeZone: "UTC" });
const monthFmt = new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric", timeZone: "UTC" });

export const toDisplay = (ars: number, c: Currency) => (c === "USD" ? ars / USD_RATE : ars);
export const fromDisplay = (v: number, c: Currency) => (c === "USD" ? v * USD_RATE : v);

export const formatMoney = (ars: number, c: Currency) => moneyFmt[c].format(toDisplay(ars, c));
export const formatPercent = (n: number) => `${percentFmt.format(n)}%`;
export const formatDate = (iso: string) => dateFmt.format(new Date(`${iso}T00:00:00Z`));

export const monthKey = (iso: string) => iso.slice(0, 7);
export const shiftMonth = (key: string, delta: number) => {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};
export const formatMonth = (key: string) => {
  const s = monthFmt.format(new Date(`${key}-01T00:00:00Z`));
  return s.charAt(0).toUpperCase() + s.slice(1);
};
export const daysInMonth = (key: string) => {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
};
