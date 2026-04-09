export function formatMoney(value, currency) {
  const cur = currency && currency.length === 3 ? currency : 'USD'
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: cur,
      maximumFractionDigits: 2,
    }).format(value)
  } catch {
    return typeof value === 'number' ? value.toFixed(2) : String(value)
  }
}
