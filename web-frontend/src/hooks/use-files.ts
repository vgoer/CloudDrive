'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchFiles, FileItem } from '@/lib/api/files';

interface UseFilesParams {
  parentId?: string | null;
  search?: string;
  page?: number;
  pageSize?: number;
}

export function useFiles(params: UseFilesParams = {}) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['files', params],
    queryFn: () => fetchFiles({ pageSize: 20, ...params }),
    placeholderData: (prev) => prev,
  });

  const invalidateFiles = () => {
    queryClient.invalidateQueries({ queryKey: ['files'] });
  };

  return {
    files: query.data?.items ?? [],
    total: query.data?.total ?? 0,
    totalPages: query.data?.totalPages ?? 0,
    isLoading: query.isLoading,
    isError: query.isError,
    invalidateFiles,
  };
}
