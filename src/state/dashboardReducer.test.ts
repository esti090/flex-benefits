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
  it('adds new requests at the top', () => {
    const state = dashboardReducer(ready([request('a', '2026-12-01')]), {
      type: 'requestCreated',
      request: request('b', '2026-12-02'),
    });
    expect(state.status === 'ready' && state.requests.map((r) => r.id)).toEqual(['b', 'a']);
  });

  it('restores a request after a failure, in its date position', () => {
    const a = request('a', '2026-12-03');
    const b = request('b', '2026-12-02');
    const c = request('c', '2026-12-01');
    let state = dashboardReducer(ready([a, b, c]), { type: 'requestRemoved', id: 'b' });
    state = dashboardReducer(state, { type: 'requestRestored', request: b });
    expect(state.status === 'ready' && state.requests.map((r) => r.id)).toEqual(['a', 'b', 'c']);
  });

  it('ignores data actions while loading', () => {
    const loading: DashboardState = { status: 'loading' };
    expect(dashboardReducer(loading, { type: 'requestRemoved', id: 'x' })).toBe(loading);
  });
});
