export function formatBaht(value: number): string {
  return new Intl.NumberFormat("th-TH", {
    style: "currency",
    currency: "THB",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatStock(value: number): string {
  return new Intl.NumberFormat("th-TH").format(value);
}

export function formatDateTime(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export const PAYMENT_LABELS = {
  cash: "เงินสด",
  transfer: "โอนเงิน",
  promptpay: "PromptPay",
} as const;
