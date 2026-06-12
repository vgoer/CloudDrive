import { apiClient } from './client';

export interface FileItem {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  status: string;
  parentId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FileListResponse {
  items: FileItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface InitUploadParams {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  parentId?: string;
}

export interface InitUploadResult {
  fileId: string;
  totalChunks: number;
  chunkSize: number;
}

export async function fetchFiles(params: {
  parentId?: string | null;
  search?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}): Promise<FileListResponse> {
  const response = await apiClient.get('/files', { params });
  return response.data.data;
}

export async function initUpload(params: InitUploadParams): Promise<InitUploadResult> {
  const response = await apiClient.post('/files/upload/init', params);
  return response.data.data;
}

export async function uploadChunk(fileId: string, chunkIndex: number, data: Blob) {
  await apiClient.post('/files/upload/chunk', data, {
    headers: { 'Content-Type': 'application/octet-stream' },
    params: { fileId, chunkIndex },
  });
}

export async function completeUpload(fileId: string) {
  const response = await apiClient.post('/files/upload/complete', { fileId });
  return response.data.data;
}

export async function deleteFile(fileId: string) {
  await apiClient.delete(`/files/${fileId}`);
}

export async function renameFile(fileId: string, name: string) {
  await apiClient.patch(`/files/${fileId}`, { name });
}

export async function moveFile(fileId: string, targetParentId: string | null) {
  await apiClient.post(`/files/${fileId}/move`, { targetParentId });
}

export async function batchDeleteFiles(fileIds: string[]) {
  await apiClient.post('/files/batch-delete', { fileIds });
}

export function getDownloadUrl(fileId: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api/v1';
  return `${baseUrl}/files/${fileId}/download`;
}

export async function downloadFileBlob(fileId: string, fileName: string) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  const res = await fetch(getDownloadUrl(fileId), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Download failed');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}
