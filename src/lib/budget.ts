import type { AllocationRequest, Benefit, CategoryId, Employee } from '../types';

/** Las solicitudes rechazadas no consumen presupuesto. */
const counts = (r: AllocationRequest) => r.status !== 'rejected';

const roundCents = (n: number) => Math.round(n * 100) / 100;

export function usedInMonth(requests: AllocationRequest[], month: string): number {
  return roundCents(
    requests.filter((r) => r.month === month && counts(r)).reduce((sum, r) => sum + r.amount, 0),
  );
}

export function usedForBenefit(
  requests: AllocationRequest[],
  benefitId: string,
  month: string,
): number {
  return usedInMonth(
    requests.filter((r) => r.benefitId === benefitId),
    month,
  );
}

export function remainingBudget(
  employee: Employee,
  requests: AllocationRequest[],
  month: string,
): number {
  return roundCents(employee.monthlyBudget - usedInMonth(requests, month));
}

/** Cuánto se puede asignar todavía a un beneficio: el menor entre su límite y el presupuesto libre. */
export function availableForBenefit(
  employee: Employee,
  benefit: Benefit,
  requests: AllocationRequest[],
  month: string,
): number {
  const leftInBenefit = benefit.monthlyLimit - usedForBenefit(requests, benefit.id, month);
  const leftInBudget = remainingBudget(employee, requests, month);
  return roundCents(Math.max(0, Math.min(leftInBenefit, leftInBudget)));
}

export function usageByCategory(
  benefits: Benefit[],
  requests: AllocationRequest[],
  month: string,
): Record<CategoryId, number> {
  const result: Record<CategoryId, number> = {
    meal: 0,
    transport: 0,
    childcare: 0,
    training: 0,
    health: 0,
  };
  const categoryOf = new Map(benefits.map((b) => [b.id, b.category]));
  for (const r of requests) {
    const category = categoryOf.get(r.benefitId);
    if (category && r.month === month && counts(r)) {
      result[category] = roundCents(result[category] + r.amount);
    }
  }
  return result;
}

export function currentMonth(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}
