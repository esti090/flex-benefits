import { describe, expect, it, vi } from 'vitest';
import { ApiError, createHttpApi, createMockApi } from './benefitsApi';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('createHttpApi', () => {
  it('sends a POST with a JSON body', async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse({ id: '1' }, 201));
    const api = createHttpApi('https://api.test', fetchFn);

    await api.createRequest({ benefitId: 'b', amount: 10, month: '2026-12' });

    expect(fetchFn).toHaveBeenCalledWith(
      'https://api.test/requests',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ benefitId: 'b', amount: 10, month: '2026-12' }) }),
    );
  });

  it('turns error responses into ApiError with the server message', async () => {
    const fetchFn = vi.fn().mockResolvedValue(jsonResponse({ message: 'Insufficient balance' }, 422));
    const api = createHttpApi('https://api.test', fetchFn);

    await expect(api.getBenefits()).rejects.toEqual(new ApiError(422, 'Insufficient balance'));
  });

  it('accepts 204 responses without a body', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    await expect(createHttpApi('', fetchFn).cancelRequest('1')).resolves.toBeUndefined();
  });
});

describe('createMockApi', () => {
  it('creates requests as pending', async () => {
    const api = createMockApi({ latencyMs: 0 });
    const created = await api.createRequest({ benefitId: 'b-meal', amount: 5, month: '2026-12' });
    expect(created.status).toBe('pending');
    expect((await api.getRequests())[0]?.id).toBe(created.id);
  });

  it('does not allow cancelling approved requests', async () => {
    const api = createMockApi({ latencyMs: 0 });
    await expect(api.cancelRequest('r-1')).rejects.toMatchObject({ status: 409 });
  });
});
