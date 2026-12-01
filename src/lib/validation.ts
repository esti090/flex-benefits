import { z } from 'zod';
import { formatCurrency } from './format';

/**
 * El esquema depende del contexto (cuánto queda disponible), así que se crea con una factoría
 * en lugar de ser una constante. Así la regla de negocio vive en un solo sitio y se puede testear.
 */
export function createAllocationSchema(available: number) {
  return z.object({
    amount: z.coerce
      .number({ invalid_type_error: 'Introduce un importe válido' })
      .positive('El importe debe ser mayor que 0')
      .multipleOf(0.01, 'Máximo dos decimales')
      .max(available, `Solo puedes asignar hasta ${formatCurrency(available)}`),
    note: z
      .string()
      .trim()
      .max(140, 'La nota no puede superar 140 caracteres')
      .optional()
      .transform((v) => (v ? v : undefined)),
  });
}

export type AllocationFormValues = z.infer<ReturnType<typeof createAllocationSchema>>;

export type FieldErrors = Partial<Record<'amount' | 'note', string>>;

export function validateAllocation(
  input: { amount: string; note: string },
  available: number,
): { success: true; data: AllocationFormValues } | { success: false; errors: FieldErrors } {
  const result = createAllocationSchema(available).safeParse(input);
  if (result.success) return { success: true, data: result.data };

  const errors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if ((field === 'amount' || field === 'note') && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return { success: false, errors };
}
