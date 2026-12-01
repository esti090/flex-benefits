import { describe, expect, it } from 'vitest';
import { validateAllocation } from './validation';

describe('validateAllocation', () => {
  it('acepta un importe válido y normaliza la nota vacía', () => {
    const result = validateAllocation({ amount: '25.50', note: '   ' }, 100);
    expect(result).toEqual({ success: true, data: { amount: 25.5, note: undefined } });
  });

  it.each([
    ['', 'El importe debe ser mayor que 0'],
    ['abc', 'Introduce un importe válido'],
    ['-5', 'El importe debe ser mayor que 0'],
    ['10.123', 'Máximo dos decimales'],
  ])('rechaza "%s"', (amount, message) => {
    const result = validateAllocation({ amount, note: '' }, 100);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.amount).toBe(message);
  });

  it('no permite superar el disponible', () => {
    const result = validateAllocation({ amount: '150', note: '' }, 100);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.amount).toMatch(/Solo puedes asignar hasta/);
  });

  it('limita la longitud de la nota', () => {
    const result = validateAllocation({ amount: '10', note: 'x'.repeat(141) }, 100);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.note).toBeDefined();
  });
});
