import { useState } from 'react';
import type { BenefitsApi } from './api/benefitsApi';
import { AllocationForm } from './components/AllocationForm';
import { BenefitList } from './components/BenefitList';
import { BudgetSummary } from './components/BudgetSummary';
import { RequestHistory } from './components/RequestHistory';
import { useDashboard } from './hooks/useDashboard';
import { availableForBenefit, currentMonth } from './lib/budget';
import { formatMonth } from './lib/format';

export default function App({ api }: { api: BenefitsApi }) {
  const { state, reload, createRequest, cancelRequest } = useDashboard(api);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const month = currentMonth();

  if (state.status === 'loading') {
    return (
      <main className="grid min-h-screen place-items-center" aria-busy="true">
        <p className="text-slate-500">Cargando tus beneficios…</p>
      </main>
    );
  }

  if (state.status === 'error') {
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <div role="alert" className="max-w-sm text-center">
          <p className="font-medium">No hemos podido cargar tus datos</p>
          <p className="mt-1 text-sm text-slate-600">{state.error}</p>
          <button
            type="button"
            onClick={reload}
            className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Reintentar
          </button>
        </div>
      </main>
    );
  }

  const { employee, benefits, requests } = state;
  const monthRequests = requests.filter((r) => r.month === month);
  const selected = benefits.find((b) => b.id === selectedId) ?? null;
  const availableFor = (b: (typeof benefits)[number]) => availableForBenefit(employee, b, requests, month);

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <p className="font-semibold">Flex Benefits</p>
          <p className="text-sm text-slate-600">
            Hola, <span className="font-medium text-slate-900">{employee.name.split(' ')[0]}</span>
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-semibold tracking-tight">Tu retribución flexible · {formatMonth(month)}</h1>

        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-1">
            <BudgetSummary employee={employee} benefits={benefits} requests={requests} month={month} />
            {selected && (
              <AllocationForm
                key={selected.id}
                benefit={selected}
                available={availableFor(selected)}
                month={month}
                onSubmit={createRequest}
                onClose={() => setSelectedId(null)}
              />
            )}
          </div>
          <div className="space-y-6 lg:col-span-2">
            <BenefitList
              benefits={benefits}
              availableFor={availableFor}
              selectedId={selectedId}
              onSelect={(b) => setSelectedId(b.id)}
            />
            <RequestHistory requests={monthRequests} benefits={benefits} onCancel={cancelRequest} />
          </div>
        </div>
      </main>
    </div>
  );
}
