const currency = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' });

export const formatCurrency = (value: number) => currency.format(value);

export function formatMonth(month: string): string {
  const [year, m] = month.split('-').map(Number);
  const label = new Date(year ?? 1970, (m ?? 1) - 1, 1).toLocaleDateString('en-GB', {
    month: 'long',
    year: 'numeric',
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
