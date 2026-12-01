import type { AllocationRequest, Benefit, Employee } from '../types';

export type DashboardState =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | {
      status: 'ready';
      employee: Employee;
      benefits: Benefit[];
      requests: AllocationRequest[];
    };

export type DashboardAction =
  | { type: 'load' }
  | { type: 'loaded'; employee: Employee; benefits: Benefit[]; requests: AllocationRequest[] }
  | { type: 'failed'; error: string }
  | { type: 'requestCreated'; request: AllocationRequest }
  /** Cancelación optimista: se quita al instante y se restaura si el servidor falla. */
  | { type: 'requestRemoved'; id: string }
  | { type: 'requestRestored'; request: AllocationRequest };

export const initialState: DashboardState = { status: 'loading' };

export function dashboardReducer(state: DashboardState, action: DashboardAction): DashboardState {
  switch (action.type) {
    case 'load':
      return { status: 'loading' };
    case 'loaded':
      return {
        status: 'ready',
        employee: action.employee,
        benefits: action.benefits,
        requests: action.requests,
      };
    case 'failed':
      return { status: 'error', error: action.error };
  }

  // El resto de acciones solo tienen sentido con datos cargados.
  if (state.status !== 'ready') return state;

  switch (action.type) {
    case 'requestCreated':
      return { ...state, requests: [action.request, ...state.requests] };
    case 'requestRemoved':
      return { ...state, requests: state.requests.filter((r) => r.id !== action.id) };
    case 'requestRestored':
      if (state.requests.some((r) => r.id === action.request.id)) return state;
      return {
        ...state,
        requests: [...state.requests, action.request].sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt),
        ),
      };
  }
}
