import type { Currency } from "./types";

const LOCALE = "ar-SA-u-nu-latn";

export function money(amount: number, currency: Currency = "SAR") {
  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency,
    maximumFractionDigits: currency === "KWD" || currency === "JOD" ? 3 : 0,
  }).format(amount);
}

export function usd(amount: number) {
  return `$${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(amount)}`;
}

export function num(n: number) {
  return new Intl.NumberFormat(LOCALE).format(n);
}

export function date(iso: string) {
  return new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium" }).format(new Date(iso));
}

export function dateTime(iso: string) {
  return new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}

export function monthName(iso: string) {
  return new Intl.DateTimeFormat(LOCALE, { month: "short" }).format(new Date(iso));
}

export function percent(n: number) {
  return new Intl.NumberFormat(LOCALE, { style: "percent", maximumFractionDigits: 0 }).format(n);
}

export const statusLabel: Record<string, string> = {
  paid: "مدفوع",
  pending: "بانتظار الدفع",
  refunded: "مسترجع",
};

export const methodLabel: Record<string, string> = {
  cib: "الذهبية / CIB",
  baridmob: "بريدي موب",
  cashplus: "Cash Plus",
  mada: "مدى / بطاقة",
  applepay: "Apple Pay",
  stcpay: "STC Pay",
  fawry: "فوري",
  zaincash: "زين كاش",
  tabby: "تقسيط تابي",
  bank: "تحويل بنكي",
};
