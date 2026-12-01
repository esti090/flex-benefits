import { usageByCategory, usedInMonth } from '../lib/budget';
import { formatCurrency } from '../lib/format';
import { CATEGORY_LABELS, type AllocationRequest, type Benefit, type CategoryId, type Employee } from '../types';
import { ProgressBar } from './ProgressBar';

interface Props {
  employee: Employee;
  benefits: Benefit[];
  requests: AllocationRequest[];
  month: string;
}

export function BudgetSummary({ employee, benefits, requests, month }: Props) {
  const used = usedInMonth(requests, month);
  const byCategory = usageByCategory(benefits, requests, month);
  const limitByCategory = (category: CategoryId) =>
    benefits.filter((b) => b.category === category).reduce((s, b) => s + b.monthlyLimit, 0);

  return (
    <section aria-labelledby="budget-title" className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h2 id="budget-title" className="text-sm font-medium text-slate-500">
        Presupuesto del mes
      </h2>
      <p className="mt-2 text-3xl font-semibold tracking-tight">
        {formatCurrency(employee.monthlyBudget - used)}
        <span className="ml-2 text-base font-normal text-slate-500">
          disponibles de {formatCurrency(employee.monthlyBudget)}
        </span>
      </p>
      <div className="mt-4">
        <ProgressBar value={used} max={employee.monthlyBudget} label="Presupuesto usado" />
      </div>

      <ul className="mt-6 space-y-3">
        {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((category) => (
          <li key={category}>
            <div className="mb-1 flex justify-between text-sm">
              <span>{CATEGORY_LABELS[category]}</span>
              <span className="tabular-nums text-slate-600">
                {formatCurrency(byCategory[category])} / {formatCurrency(limitByCategory(category))}
              </span>
            </div>
            <ProgressBar
              value={byCategory[category]}
              max={limitByCategory(category)}
              label={`Uso de ${CATEGORY_LABELS[category]}`}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
