import { describe, expect, it } from 'vitest';
import { validateAllocation } from './validation';

describe('validateAllocation', () => {
  it('accepts a valid amount and normalises an empty note', () => {
    const result = validateAllocation({ amount: '25.50', note: '   ' }, 100);
    expect(result).toEqual({ success: true, data: { amount: 25.5, note: undefined } });
  });

  it.each([
    ['', 'The amount must be greater than 0'],
    ['abc', 'Enter a valid amount'],
    ['-5', 'The amount must be greater than 0'],
    ['10.123', 'Use at most two decimal places'],
  ])('rejects "%s"', (amount, message) => {
    const result = validateAllocation({ amount, note: '' }, 100);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.amount).toBe(message);
  });

  it('does not allow exceeding the available balance', () => {
    const result = validateAllocation({ amount: '150', note: '' }, 100);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.amount).toMatch(/You can only allocate up to/);
  });

  it('limits the note length', () => {
    const result = validateAllocation({ amount: '10', note: 'x'.repeat(141) }, 100);
    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.note).toBeDefined();
  });
});
