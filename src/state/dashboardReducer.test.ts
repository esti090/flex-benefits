import { describe, expect, it } from 'vitest';
import type { AllocationRequest } from '../types';
import { dashboardReducer, type DashboardState } from './dashboardReducer';

const request = (id: string, createdAt: string): AllocationRequest => ({
  id,
  benefitId: 'b',
  amount: 10,
  month: '2026-12',
  status: 'pending',
  createdAt,
});

const ready = (requests: AllocationRequest[]): DashboardState => ({
  status: 'ready',
  employee: { id: 'e', name: 'Test', monthlyBudget: 100 },
  benefits: [],
  requests,
});

describe('dashboardReducer', () => {
  it('añade las solicitudes nuevas al principio', () => {
    const state = dashboardReducer(ready([request('a', '2026-12-01')]), {
      type: 'requestCreated',
      request: request('b', '2026-12-02'),
    });
    expect(state.status === 'ready' && state.requests.map((r) => r.id)).toEqual(['b', 'a']);
  });

  it('restaura una solicitud tras un fallo, en su posición por fecha', () => {
    const a = request('a', '2026-12-03');
    const b = request('b', '2026-12-02');
    const c = request('c', '2026-12-01');
    let state = dashboardReducer(ready([a, b, c]), { type: 'requestRemoved', id: 'b' });
    state = dashboardReducer(state, { type: 'requestRestored', request: b });
    expect(state.status === 'ready' && state.requests.map((r) => r.id)).toEqual(['a', 'b', 'c']);
  });

  it('ignora acciones de datos mientras está cargando', () => {
    const loading: DashboardState = { status: 'loading' };
    expect(dashboardReducer(loading, { type: 'requestRemoved', id: 'x' })).toBe(loading);
  });
});
