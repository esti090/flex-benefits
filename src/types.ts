export type CategoryId = 'meal' | 'transport' | 'childcare' | 'training' | 'health';

export interface Employee {
  id: string;
  name: string;
  /** Presupuesto mensual de retribución flexible, en euros. */
  monthlyBudget: number;
}

export interface Benefit {
  id: string;
  category: CategoryId;
  name: string;
  provider: string;
  description: string;
  /** Importe máximo que la empresa permite asignar a este beneficio cada mes. */
  monthlyLimit: number;
}

export type RequestStatus = 'pending' | 'approved' | 'rejected';

export interface AllocationRequest {
  id: string;
  benefitId: string;
  amount: number;
  /** Mes en formato YYYY-MM. */
  month: string;
  note?: string;
  status: RequestStatus;
  createdAt: string;
}

export type NewAllocation = Pick<AllocationRequest, 'benefitId' | 'amount' | 'month' | 'note'>;

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  meal: 'Comida',
  transport: 'Transporte',
  childcare: 'Guardería',
  training: 'Formación',
  health: 'Salud',
};
