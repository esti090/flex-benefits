import { useState } from 'react';
import { formatCurrency, formatDate } from '../lib/format';
import type { AllocationRequest, Benefit, RequestStatus } from '../types';

const STATUS: Record<RequestStatus, { label: string; className: string }> = {
  pending: { label: 'Pending', className: 'bg-amber-100 text-amber-800' },
  approved: { label: 'Approved', className: 'bg-emerald-100 text-emerald-800' },
  rejected: { label: 'Rejected', className: 'bg-rose-100 text-rose-800' },
};

interface Props {
  requests: AllocationRequest[];
  benefits: Benefit[];
  onCancel: (id: string) => Promise<void>;
}

export function RequestHistory({ requests, benefits, onCancel }: Props) {
  const [error, setError] = useState<string | null>(null);
  const nameOf = (id: string) => benefits.find((b) => b.id === id)?.name ?? 'Benefit';

  async function handleCancel(id: string) {
    setError(null);
    try {
      await onCancel(id);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The request could not be cancelled');
    }
  }

  return (
    <section aria-labelledby="history-title" className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h2 id="history-title" className="text-lg font-semibold">
        This month's requests
      </h2>
      <p aria-live="polite" className="text-sm text-rose-600">
        {error}
      </p>

      {requests.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">You haven't made any requests this month yet.</p>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100">
          {requests.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">{nameOf(r.benefitId)}</p>
                <p className="truncate text-sm text-slate-500">
                  {formatDate(r.createdAt)}
                  {r.note && ` · ${r.note}`}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="tabular-nums">{formatCurrency(r.amount)}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[r.status].className}`}>
                  {STATUS[r.status].label}
                </span>
                {r.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => handleCancel(r.id)}
                    className="rounded-lg px-2 py-1 text-sm text-slate-600 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:outline-none"
                    aria-label={`Cancel request for ${nameOf(r.benefitId)}`}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
