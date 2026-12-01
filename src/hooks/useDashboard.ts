import { useCallback, useEffect, useReducer } from 'react';
import type { BenefitsApi } from '../api/benefitsApi';
import { dashboardReducer, initialState } from '../state/dashboardReducer';
import type { NewAllocation } from '../types';

const messageOf = (e: unknown) => (e instanceof Error ? e.message : 'Ha ocurrido un error inesperado');

export function useDashboard(api: BenefitsApi) {
  const [state, dispatch] = useReducer(dashboardReducer, initialState);

  const load = useCallback(async (signal?: { cancelled: boolean }) => {
    dispatch({ type: 'load' });
    try {
      // Las tres peticiones son independientes: se lanzan en paralelo.
      const [employee, benefits, requests] = await Promise.all([
        api.getEmployee(),
        api.getBenefits(),
        api.getRequests(),
      ]);
      if (!signal?.cancelled) dispatch({ type: 'loaded', employee, benefits, requests });
    } catch (e) {
      if (!signal?.cancelled) dispatch({ type: 'failed', error: messageOf(e) });
    }
  }, [api]);

  useEffect(() => {
    const signal = { cancelled: false };
    void load(signal);
    return () => {
      signal.cancelled = true;
    };
  }, [load]);

  const createRequest = useCallback(
    async (input: NewAllocation) => {
      const request = await api.createRequest(input);
      dispatch({ type: 'requestCreated', request });
      return request;
    },
    [api],
  );

  const cancelRequest = useCallback(
    async (id: string) => {
      if (state.status !== 'ready') return;
      const previous = state.requests.find((r) => r.id === id);
      if (!previous) return;
      dispatch({ type: 'requestRemoved', id });
      try {
        await api.cancelRequest(id);
      } catch (e) {
        dispatch({ type: 'requestRestored', request: previous });
        throw new Error(messageOf(e));
      }
    },
    [api, state],
  );

  return { state, reload: () => load(), createRequest, cancelRequest };
}
