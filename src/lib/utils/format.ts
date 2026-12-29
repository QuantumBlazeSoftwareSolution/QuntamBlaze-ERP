/**
 * Formats a number as a currency string.
 * e.g. 1245000 -> Rs. 1,245,000
 */
export function formatCurrency(amount: number, currency: string = "LKR"): string {
  if (currency === "LKR") {
    return `Rs. ${Number(amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    })}`.trim();
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats large numbers into compact strings.
 * e.g. 1245000 -> Rs. 1.2M
 */
export function formatCompactCurrency(amount: number): string {
  const value = Number(amount || 0);
  if (value >= 1_000_000) {
    return `Rs. ${(value / 1_000_000).toFixed(1)}M`;
  }
  if (value >= 1_000) {
    return `Rs. ${(value / 1_000).toFixed(0)}k`;
  }
  return `Rs. ${value.toLocaleString("en-US")}`;
}

/**
 * Capitalizes payment method for display.
 */
export function formatPaymentMethod(method: string): string {
  return method.charAt(0).toUpperCase() + method.slice(1);
}
