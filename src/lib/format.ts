const currency = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });

export const formatCurrency = (value: number) => currency.format(value);

export function formatMonth(month: string): string {
  const [year, m] = month.split('-').map(Number);
  const label = new Date(year ?? 1970, (m ?? 1) - 1, 1).toLocaleDateString('es-ES', {
    month: 'long',
    year: 'numeric',
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}
