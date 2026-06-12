'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PageTransition } from '@/components/animations/page-transition';
import { getTrashFiles, restoreFile, permanentDelete, emptyTrash } from '@/lib/api/trash';

export default function TrashPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['trash'],
    queryFn: () => getTrashFiles(),
  });

  const handleRestore = async (id: string, name: string) => {
    if (confirm(`确定恢复 "${name}" 吗？`)) {
      try {
        await restoreFile(id);
      } catch (e: any) {
        alert(e.response?.data?.message || '恢复失败');
      }
      queryClient.invalidateQueries({ queryKey: ['trash'] });
      queryClient.invalidateQueries({ queryKey: ['files'] });
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`确定永久删除 "${name}" 吗？此操作不可恢复！`)) {
      await permanentDelete(id);
      queryClient.invalidateQueries({ queryKey: ['trash'] });
    }
  };

  const handleEmpty = async () => {
    if (confirm('确定清空回收站？所有文件将被永久删除且不可恢复！')) {
      await emptyTrash();
      queryClient.invalidateQueries({ queryKey: ['trash'] });
    }
  };

  const files = data?.items || [];

  return (
    <PageTransition>
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">回收站</h1>
            <p className="mt-1 text-sm text-gray-500">删除的文件将在此保留 30 天后自动清理</p>
          </div>
          {files.length > 0 && (
            <button onClick={handleEmpty} className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600 hover:bg-red-100">
              清空回收站
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="mt-10 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          </div>
        ) : files.length === 0 ? (
          <div className="mt-10 text-center text-gray-400">
            <span className="text-3xl">🗑️</span>
            <p className="mt-2">回收站为空</p>
          </div>
        ) : (
          <div className="mt-6 overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">文件名</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">删除时间</th>
                  <th className="px-4 py-3 text-right font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody>
                {files.map((f: any) => (
                  <tr key={f.id} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-3">{f.name}</td>
                    <td className="px-4 py-3 text-gray-500">
                      {new Date(f.deletedAt || f.updatedAt).toLocaleString('zh-CN')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => handleRestore(f.id, f.name)}
                        className="mr-2 text-blue-600 hover:text-blue-700 text-sm">恢复</button>
                      <button onClick={() => handleDelete(f.id, f.name)}
                        className="text-red-600 hover:text-red-700 text-sm">永久删除</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
