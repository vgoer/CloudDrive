import { apiClient } from './client';

export async function getTrashFiles(page = 1, pageSize = 20) {
  const res = await apiClient.get('/trash', { params: { page, pageSize } });
  return res.data.data;
}

export async function restoreFile(fileId: string) {
  const res = await apiClient.post(`/trash/${fileId}/restore`);
  return res.data.data;
}

export async function permanentDelete(fileId: string) {
  await apiClient.delete(`/trash/${fileId}/permanent`);
}

export async function emptyTrash() {
  await apiClient.delete('/trash/empty');
}
