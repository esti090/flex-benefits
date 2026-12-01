import { createHttpApi, createMockApi } from './benefitsApi';

const baseUrl = import.meta.env.VITE_API_URL as string | undefined;

/** Si hay `VITE_API_URL` usamos el backend real; si no, la API simulada. */
export const api = baseUrl ? createHttpApi(baseUrl) : createMockApi();
