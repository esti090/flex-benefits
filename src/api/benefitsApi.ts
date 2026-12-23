import type { AllocationRequest, Benefit, Employee, NewAllocation } from '../types';
import { seedBenefits, seedEmployee, seedRequests } from './mockData';

/**
 * Backend contract. Components depend on this interface, not on `fetch`,
 * so the implementation (real REST, mock, tests) can change without touching the UI.
 */
export interface BenefitsApi {
  getEmployee(): Promise<Employee>;
  getBenefits(): Promise<Benefit[]>;
  getRequests(): Promise<AllocationRequest[]>;
  createRequest(input: NewAllocation): Promise<AllocationRequest>;
  cancelRequest(id: string): Promise<void>;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** REST implementation: GET/POST/DELETE on JSON resources. */
export function createHttpApi(baseUrl: string, fetchFn: typeof fetch = fetch): BenefitsApi {
  async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetchFn(`${baseUrl}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
    if (!res.ok) {
      const body = (await res.json().catch(() => null)) as { message?: string } | null;
      throw new ApiError(res.status, body?.message ?? `Error ${res.status} on ${path}`);
    }
    return (res.status === 204 ? undefined : await res.json()) as T;
  }

  return {
    getEmployee: () => request('/me'),
    getBenefits: () => request('/benefits'),
    getRequests: () => request('/requests'),
    createRequest: (input) => request('/requests', { method: 'POST', body: JSON.stringify(input) }),
    cancelRequest: (id) => request(`/requests/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  };
}

interface MockOptions {
  latencyMs?: number;
  /** Probability (0-1) that a write fails, to test error states. */
  failureRate?: number;
}

/** In-memory mock API with latency, for the demo and for developing without a backend. */
export function createMockApi({ latencyMs = 400, failureRate = 0 }: MockOptions = {}): BenefitsApi {
  const employee = { ...seedEmployee };
  const benefits = seedBenefits.map((b) => ({ ...b }));
  let requests = seedRequests().map((r) => ({ ...r }));

  const delay = <T>(value: T) =>
    new Promise<T>((resolve) => setTimeout(() => resolve(structuredClone(value)), latencyMs));

  const maybeFail = () => {
    if (Math.random() < failureRate) {
      throw new ApiError(503, 'The service is unavailable. Please try again.');
    }
  };

  return {
    getEmployee: () => delay(employee),
    getBenefits: () => delay(benefits),
    getRequests: () => delay(requests),
    async createRequest(input) {
      await delay(null);
      maybeFail();
      if (!benefits.some((b) => b.id === input.benefitId)) {
        throw new ApiError(404, 'Benefit not found');
      }
      const created: AllocationRequest = {
        ...input,
        id: crypto.randomUUID(),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      requests = [created, ...requests];
      return structuredClone(created);
    },
    async cancelRequest(id) {
      await delay(null);
      maybeFail();
      const target = requests.find((r) => r.id === id);
      if (!target) throw new ApiError(404, 'Request not found');
      if (target.status !== 'pending') {
        throw new ApiError(409, 'Only pending requests can be cancelled');
      }
      requests = requests.filter((r) => r.id !== id);
    },
  };
}
