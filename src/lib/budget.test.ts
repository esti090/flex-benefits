import { describe, expect, it } from 'vitest';
import type { AllocationRequest, Benefit, Employee } from '../types';
import { availableForBenefit, currentMonth, remainingBudget, usageByCategory, usedInMonth } from './budget';

const month = '2026-12';
const employee: Employee = { id: 'e', name: 'Test', monthlyBudget: 300 };
const meal: Benefit = {
  id: 'meal',
  category: 'meal',
  name: 'Comida',
  provider: '',
  description: '',
  monthlyLimit: 200,
};

const req = (overrides: Partial<AllocationRequest>): AllocationRequest => ({
  id: crypto.randomUUID(),
  benefitId: 'meal',
  amount: 10,
  month,
  status: 'approved',
  createdAt: '2026-12-01T00:00:00Z',
  ...overrides,
});

describe('budget', () => {
  it('suma solo las solicitudes del mes que no están rechazadas', () => {
    const requests = [
      req({ amount: 50 }),
      req({ amount: 20, status: 'pending' }),
      req({ amount: 999, status: 'rejected' }),
      req({ amount: 999, month: '2026-11' }),
    ];
    expect(usedInMonth(requests, month)).toBe(70);
  });

  it('evita errores de coma flotante', () => {
    expect(usedInMonth([req({ amount: 0.1 }), req({ amount: 0.2 })], month)).toBe(0.3);
  });

  it('calcula el presupuesto restante', () => {
    expect(remainingBudget(employee, [req({ amount: 120.5 })], month)).toBe(179.5);
  });

  it('el disponible de un beneficio es el menor entre su límite y el presupuesto libre', () => {
    // Límite del beneficio: 200 - 150 = 50; presupuesto libre: 300 - 150 = 150 → 50
    expect(availableForBenefit(employee, meal, [req({ amount: 150 })], month)).toBe(50);
    // Otro beneficio consume presupuesto: libre = 300 - 280 = 20 → 20
    expect(
      availableForBenefit(employee, meal, [req({ benefitId: 'other', amount: 280 })], month),
    ).toBe(20);
  });

  it('nunca devuelve un disponible negativo', () => {
    expect(availableForBenefit(employee, meal, [req({ amount: 250 })], month)).toBe(0);
  });

  it('agrupa el uso por categoría', () => {
    const usage = usageByCategory([meal], [req({ amount: 30 }), req({ amount: 12.5 })], month);
    expect(usage.meal).toBe(42.5);
    expect(usage.transport).toBe(0);
  });

  it('formatea el mes actual como YYYY-MM', () => {
    expect(currentMonth(new Date(2026, 0, 15))).toBe('2026-01');
  });
});
