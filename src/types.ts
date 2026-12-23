export type CategoryId = 'meal' | 'transport' | 'childcare' | 'training' | 'health';

export interface Employee {
  id: string;
  name: string;
  /** Monthly flexible compensation budget, in euros. */
  monthlyBudget: number;
}

export interface Benefit {
  id: string;
  category: CategoryId;
  name: string;
  provider: string;
  description: string;
  /** Maximum amount the company allows to allocate to this benefit each month. */
  monthlyLimit: number;
}

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface AllocationRequest {
  id: string;
  benefitId: string;
  amount: number;
  /** Month in YYYY-MM format. */
  month: string;
  note?: string;
  status: RequestStatus;
  createdAt: string;
}

export type NewAllocation = Pick<AllocationRequest, 'benefitId' | 'amount' | 'month' | 'note'>;

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  meal: 'Meals',
  transport: 'Transport',
  childcare: 'Childcare',
  training: 'Training',
  health: 'Health',
};
