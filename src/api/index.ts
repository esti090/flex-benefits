import { createHttpApi, createMockApi } from './benefitsApi';

const baseUrl = import.meta.env.VITE_API_URL as string | undefined;

/** Use the real backend when `VITE_API_URL` is set; otherwise, the mock API. */
export const api = baseUrl ? createHttpApi(baseUrl) : createMockApi();
