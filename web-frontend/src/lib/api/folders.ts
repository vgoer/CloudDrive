import { apiClient } from './client';

export interface FolderTreeNode {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: string;
  children: FolderTreeNode[];
}

export async function fetchFolderTree(): Promise<FolderTreeNode[]> {
  const response = await apiClient.get('/folders');
  return response.data.data;
}

export async function fetchFolderChildren(parentId: string) {
  const response = await apiClient.get(`/folders/${parentId}/children`);
  return response.data.data;
}

export async function createFolder(name: string, parentId?: string) {
  const response = await apiClient.post('/folders', { name, parentId });
  return response.data.data;
}

export async function deleteFolder(folderId: string) {
  await apiClient.delete(`/folders/${folderId}`);
}
