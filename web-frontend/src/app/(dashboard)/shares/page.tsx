'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PageTransition } from '@/components/animations/page-transition';
import { getShares, revokeShare, getShareUrl } from '@/lib/api/shares';

export default function SharesPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['shares'],
    queryFn: () => getShares(),
  });
  const [copied, setCopied] = useState('');

  const handleCopy = (code: string) => {
    const url = getShareUrl(code);
    navigator.clipboard.writeText(url);
    setCopied(code);
    setTimeout(() => setCopied(''), 2000);
  };

  const handleRevoke = async (id: string) => {
    if (confirm('确定撤销此分享？')) {
      await revokeShare(id);
      queryClient.invalidateQueries({ queryKey: ['shares'] });
    }
  };

  const shares = data?.items || [];

  return (
    <PageTransition>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">分享管理</h1>
        <p className="mt-1 text-gray-500">管理你创建的所有分享链接</p>

        {isLoading ? (
          <div className="mt-10 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          </div>
        ) : shares.length === 0 ? (
          <div className="mt-10 text-center text-gray-400">
            <span className="text-3xl">🔗</span>
            <p className="mt-2">暂无分享</p>
          </div>
        ) : (
          <div className="mt-6 space-y-3">
            {shares.map((share: any) => (
              <div key={share.id} className="flex items-center justify-between rounded-lg border bg-white p-4">
                <div>
                  <p className="font-medium">{share.file?.name || '未知文件'}</p>
                  <p className="text-sm text-gray-500">
                    访问: {share.accessCount}{share.maxAccesses ? `/${share.maxAccesses}` : ''}
                    {share.expireAt && ` · 过期: ${new Date(share.expireAt).toLocaleDateString('zh-CN')}`}
                    {share.password && ' · 🔒'}
                  </p>
                  <p className="text-xs text-gray-400 font-mono mt-1">{share.code}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleCopy(share.code)}
                    className="rounded bg-blue-50 px-3 py-1 text-xs text-blue-600 hover:bg-blue-100"
                  >{copied === share.code ? '已复制' : '复制链接'}</button>
                  <button
                    onClick={() => handleRevoke(share.id)}
                    className="rounded bg-red-50 px-3 py-1 text-xs text-red-600 hover:bg-red-100"
                  >撤销</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
