import { apiClient } from './client';

export interface ShareInfo {
  id: string;
  code: string;
  fileId: string;
  password: string | null;
  expireAt: string | null;
  maxAccesses: number | null;
  accessCount: number;
  createdAt: string;
  file?: { name: string; mimeType: string; sizeBytes: number };
}

export async function createShare(params: {
  fileId: string;
  password?: string;
  expireAt?: string;
  maxAccesses?: number;
}) {
  const res = await apiClient.post('/shares', params);
  return res.data.data;
}

export async function getShares(page = 1) {
  const res = await apiClient.get('/shares', { params: { page } });
  return res.data.data;
}

export async function getShareByCode(code: string, password?: string) {
  const res = await apiClient.get(`/shares/${code}`, { params: { password } });
  return res.data.data;
}

export async function revokeShare(id: string) {
  await apiClient.delete(`/shares/${id}`);
}

export function getShareUrl(code: string): string {
  return `${window.location.origin}/share/${code}`;
}
