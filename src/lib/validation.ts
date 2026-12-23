import { z } from 'zod';
import { formatCurrency } from './format';

/**
 * The schema depends on context (how much is still available), so it is built with a factory
 * instead of being a constant. That keeps the business rule in one place and makes it testable.
 */
export function createAllocationSchema(available: number) {
  return z.object({
    amount: z.coerce
      .number({ invalid_type_error: 'Enter a valid amount' })
      .positive('The amount must be greater than 0')
      .multipleOf(0.01, 'Use at most two decimal places')
      .max(available, `You can only allocate up to ${formatCurrency(available)}`),
    note: z
      .string()
      .trim()
      .max(140, 'The note cannot exceed 140 characters')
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
