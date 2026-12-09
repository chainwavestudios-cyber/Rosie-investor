import { base44 } from '@/api/base44Client';

export async function callFn(name, payload = {}) {
  const response = await base44.functions.invoke(name, payload);
  return response?.data ?? response;
}