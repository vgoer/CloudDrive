'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { motionTokens } from '@/lib/constants/motion-tokens';
import { getShareByCode, getShareUrl } from '@/lib/api/shares';

export default function SharePage() {
  const params = useParams();
  const code = params.code as string;
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState<'loading' | 'needPassword' | 'ready' | 'error'>('loading');
  const [fileInfo, setFileInfo] = useState<{ name: string; sizeBytes: number; mimeType: string } | null>(null);
  const [error, setError] = useState('');
  const [shareFileId, setShareFileId] = useState('');

  const loadShare = async (pwd?: string) => {
    try {
      setStatus('loading');
      const data = await getShareByCode(code, pwd);
      if (data.needPassword) {
        setStatus('needPassword');
        setFileInfo(data.file);
      } else {
        setStatus('ready');
        setFileInfo(data.file);
        setShareFileId(data.file.id);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || '加载分享失败');
      setStatus('error');
    }
  };

  useEffect(() => { loadShare(); }, [code]); // eslint-disable-line

  const handleDownload = () => {
    const base = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api/v1';
    window.open(`${base}/shares/${code}/download?password=${encodeURIComponent(password)}`, '_blank');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: motionTokens.duration.normal, ease: motionTokens.ease.decelerate }}
        className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg"
      >
        <div className="text-center">
          <span className="text-4xl">{status === 'ready' ? '📁' : status === 'error' ? '❌' : '🔗'}</span>
          <h1 className="mt-3 text-xl font-bold">分享文件</h1>
        </div>

        {status === 'loading' && (
          <div className="mt-6 flex justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          </div>
        )}

        {status === 'needPassword' && (
          <div className="mt-6">
            <p className="text-sm text-gray-600">此分享需要提取码</p>
            {fileInfo && <p className="text-sm text-gray-500 mt-1">文件: {fileInfo.name}</p>}
            <div className="mt-3 flex gap-2">
              <input
                type="text" maxLength={6} value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="输入提取码"
                className="flex-1 rounded-lg border px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
              <button
                onClick={() => loadShare(password)}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
              >确认</button>
            </div>
            {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
          </div>
        )}

        {status === 'ready' && fileInfo && (
          <div className="mt-6 text-center">
            <p className="text-lg font-semibold">{fileInfo.name}</p>
            <p className="text-sm text-gray-500 mt-1">
              {fileInfo.sizeBytes > 0
                ? `${(fileInfo.sizeBytes / 1024 / 1024).toFixed(1)} MB`
                : ''}
            </p>
            <button
              onClick={handleDownload}
              className="mt-4 rounded-lg bg-blue-600 px-6 py-2.5 text-white hover:bg-blue-700 transition-colors"
            >下载文件</button>
          </div>
        )}

        {status === 'error' && (
          <div className="mt-6 text-center">
            <p className="text-red-500">{error}</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
