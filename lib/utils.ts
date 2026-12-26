import dayjs from "dayjs";

export function formatCurrency(value: number, currency = "USD"): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `$${value.toFixed(2)}`;
  }
}

export function formatSubscriptionDateTime(value?: string): string {
  const date = dayjs(value);

  if (!value) return "Not provided";

  if (!value.trim() || !date.isValid()) {
    return "not provided";
  }

  return date.format("MM/DD/YYYY");
}

export function formatStatusLabel(value?: string): string {
  if (!value) return "Not provided";
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}
