import { useMemo, useState } from 'react';
import { formatCurrency } from '../lib/format';
import { CATEGORY_LABELS, type Benefit, type CategoryId } from '../types';

interface Props {
  benefits: Benefit[];
  availableFor: (benefit: Benefit) => number;
  selectedId: string | null;
  onSelect: (benefit: Benefit) => void;
}

type Filter = CategoryId | 'all';

export function BenefitList({ benefits, availableFor, selectedId, onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return benefits.filter(
      (b) =>
        (filter === 'all' || b.category === filter) &&
        (!q || `${b.name} ${b.description} ${b.provider}`.toLowerCase().includes(q)),
    );
  }, [benefits, query, filter]);

  return (
    <section aria-labelledby="benefits-title" className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h2 id="benefits-title" className="text-lg font-semibold">
        Beneficios
      </h2>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="flex-1">
          <span className="sr-only">Buscar beneficio</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar…"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </label>
        <label>
          <span className="sr-only">Filtrar por categoría</span>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          >
            <option value="all">Todas las categorías</option>
            {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="mt-6 text-sm text-slate-500">No hay beneficios que coincidan con tu búsqueda.</p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {visible.map((benefit) => {
            const available = availableFor(benefit);
            const selected = benefit.id === selectedId;
            return (
              <li key={benefit.id}>
                <button
                  type="button"
                  onClick={() => onSelect(benefit)}
                  aria-pressed={selected}
                  className={`h-full w-full rounded-xl border p-4 text-left transition focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:outline-none ${
                    selected ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-xs font-medium tracking-wide text-indigo-700 uppercase">
                    {CATEGORY_LABELS[benefit.category]}
                  </span>
                  <span className="mt-1 block font-medium">{benefit.name}</span>
                  <span className="mt-1 block text-sm text-slate-600">{benefit.description}</span>
                  <span className="mt-3 block text-sm tabular-nums">
                    {available > 0 ? (
                      <>Puedes asignar hasta <strong>{formatCurrency(available)}</strong></>
                    ) : (
                      <span className="text-slate-500">Sin saldo disponible este mes</span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
