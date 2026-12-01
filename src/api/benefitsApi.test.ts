import { describe, expect, it, vi } from 'vitest';
import { ApiError, createHttpApi, createMockApi } from './benefitsApi';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('createHttpApi', () => {
  it('hace POST con el cuerpo en JSON', async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse({ id: '1' }, 201));
    const api = createHttpApi('https://api.test', fetchFn);

    await api.createRequest({ benefitId: 'b', amount: 10, month: '2026-12' });

    expect(fetchFn).toHaveBeenCalledWith(
      'https://api.test/requests',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ benefitId: 'b', amount: 10, month: '2026-12' }) }),
    );
  });

  it('convierte las respuestas de error en ApiError con el mensaje del servidor', async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse({ message: 'Sin saldo' }, 422));
    const api = createHttpApi('https://api.test', fetchFn);

    await expect(api.getBenefits()).rejects.toEqual(new ApiError(422, 'Sin saldo'));
  });

  it('acepta respuestas 204 sin cuerpo', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    await expect(createHttpApi('', fetchFn).cancelRequest('1')).resolves.toBeUndefined();
  });
});

describe('createMockApi', () => {
  it('crea solicitudes como pendientes', async () => {
    const api = createMockApi({ latencyMs: 0 });
    const created = await api.createRequest({ benefitId: 'b-meal', amount: 5, month: '2026-12' });
    expect(created.status).toBe('pending');
    expect((await api.getRequests())[0]?.id).toBe(created.id);
  });

  it('no deja cancelar solicitudes ya aprobadas', async () => {
    const api = createMockApi({ latencyMs: 0 });
    await expect(api.cancelRequest('r-1')).rejects.toMatchObject({ status: 409 });
  });
});
