import { useId, useState, type FormEvent } from 'react';
import { formatCurrency } from '../lib/format';
import { validateAllocation, type FieldErrors } from '../lib/validation';
import type { Benefit, NewAllocation } from '../types';

interface Props {
  benefit: Benefit;
  available: number;
  month: string;
  onSubmit: (input: NewAllocation) => Promise<unknown>;
  onClose: () => void;
}

export function AllocationForm({ benefit, available, month, onSubmit, onClose }: Props) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const id = useId();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setServerError(null);
    setSuccess(false);

    const result = validateAllocation({ amount, note }, available);
    if (!result.success) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await onSubmit({ benefitId: benefit.id, month, ...result.data });
      setAmount('');
      setNote('');
      setSuccess(true);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'No se pudo enviar la solicitud');
    } finally {
      setSubmitting(false);
    }
  }

  const inputClass = (hasError: boolean) =>
    `mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none ${
      hasError ? 'border-rose-400 focus:ring-rose-200' : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-200'
    }`;

  return (
    <section aria-labelledby={`${id}-title`} className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id={`${id}-title`} className="text-lg font-semibold">
            Asignar a {benefit.name}
          </h2>
          <p className="text-sm text-slate-600">Disponible: {formatCurrency(available)}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:outline-none"
        >
          Cerrar
        </button>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        <div>
          <label htmlFor={`${id}-amount`} className="text-sm font-medium">
            Importe (€)
          </label>
          <input
            id={`${id}-amount`}
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(',', '.'))}
            aria-invalid={Boolean(errors.amount)}
            aria-describedby={errors.amount ? `${id}-amount-error` : undefined}
            className={inputClass(Boolean(errors.amount))}
          />
          {errors.amount && (
            <p id={`${id}-amount-error`} className="mt-1 text-sm text-rose-600">
              {errors.amount}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${id}-note`} className="text-sm font-medium">
            Nota <span className="font-normal text-slate-500">(opcional)</span>
          </label>
          <textarea
            id={`${id}-note`}
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-invalid={Boolean(errors.note)}
            aria-describedby={errors.note ? `${id}-note-error` : undefined}
            className={inputClass(Boolean(errors.note))}
          />
          {errors.note && (
            <p id={`${id}-note-error`} className="mt-1 text-sm text-rose-600">
              {errors.note}
            </p>
          )}
        </div>

        <div aria-live="polite">
          {serverError && <p className="text-sm text-rose-600">{serverError}</p>}
          {success && <p className="text-sm text-emerald-700">Solicitud enviada. Queda pendiente de aprobación.</p>}
        </div>

        <button
          type="submit"
          disabled={submitting || available <= 0}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? 'Enviando…' : 'Solicitar asignación'}
        </button>
      </form>
    </section>
  );
}
