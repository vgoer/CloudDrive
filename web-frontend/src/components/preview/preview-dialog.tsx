'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { motionTokens } from '@/lib/constants/motion-tokens';
import { FileItem } from '@/lib/api/files';

interface PreviewDialogProps {
  file: FileItem | null;
  onClose: () => void;
}

function getPreviewUrl(fileId: string, type: string): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api/v1';
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : '';
  return `${base}/preview/${type}/${fileId}?token=${token}`;
}

function isImage(mime: string) { return /^image\//.test(mime); }
function isVideo(mime: string) { return /^video\//.test(mime); }
function isAudio(mime: string) { return /^audio\//.test(mime); }
function isPdf(mime: string) { return mime === 'application/pdf'; }
function isText(mime: string) { return /^text\//.test(mime) || ['application/json', 'application/javascript', 'application/xml'].includes(mime); }

function FileIcon(mimeType: string) {
  if (isImage(mimeType)) return '🖼️';
  if (isVideo(mimeType)) return '🎬';
  if (isAudio(mimeType)) return '🎵';
  if (isPdf(mimeType)) return '📕';
  if (isText(mimeType)) return '📝';
  return '📄';
}

export function PreviewDialog({ file, onClose }: PreviewDialogProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (file) window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [file, onClose]);

  if (!file) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.92 }}
          transition={{ duration: motionTokens.duration.normal, ease: motionTokens.ease.decelerate }}
          onClick={(e) => e.stopPropagation()}
          className="relative flex max-h-[92vh] max-w-[92vw] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        >
          {/* Title bar */}
          <div className="flex shrink-0 items-center gap-3 border-b px-5 py-3">
            <span className="text-xl">{FileIcon(file.mimeType)}</span>
            <div className="flex-1 min-w-0">
              <h3 className="truncate text-base font-semibold text-gray-900">{file.name}</h3>
              <p className="text-xs text-gray-400">
                {file.mimeType}
                {file.sizeBytes > 0 && ` · ${(file.sizeBytes / 1024 / 1024).toFixed(1)} MB`}
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Preview Content */}
          <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-gray-50">
            {isImage(file.mimeType) && (
              <img
                src={getPreviewUrl(file.id, 'image')}
                alt={file.name}
                className="max-h-[70vh] max-w-full rounded-lg object-contain shadow"
              />
            )}

            {isVideo(file.mimeType) && (
              <video controls autoPlay className="max-h-[70vh] max-w-full rounded-lg shadow">
                <source src={getPreviewUrl(file.id, 'video')} type={file.mimeType} />
                您的浏览器不支持视频播放
              </video>
            )}

            {isAudio(file.mimeType) && (
              <div className="flex flex-col items-center gap-4 py-8">
                <span className="text-6xl">🎵</span>
                <p className="text-lg font-medium text-gray-700">{file.name}</p>
                <audio controls autoPlay className="w-80">
                  <source src={getPreviewUrl(file.id, 'audio')} type={file.mimeType} />
                </audio>
              </div>
            )}

            {isPdf(file.mimeType) && (
              <iframe
                src={getPreviewUrl(file.id, 'image')}
                className="h-[75vh] w-full rounded-lg border shadow"
                title={file.name}
              />
            )}

            {isText(file.mimeType) && (
              <TextPreview fileId={file.id} />
            )}
          </div>

          {/* Footer */}
          <div className="flex shrink-0 items-center justify-between border-t bg-white px-5 py-3">
            <p className="text-xs text-gray-400">按 ESC 关闭</p>
            <button
              onClick={onClose}
              className="rounded-lg bg-gray-100 px-4 py-1.5 text-sm text-gray-600 hover:bg-gray-200 transition-colors"
            >
              关闭
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function TextPreview({ fileId }: { fileId: string }) {
  const [content, setContent] = useState<string>('加载中...');

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : '';
    fetch(getPreviewUrl(fileId, 'text'), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setContent(data.data?.content || data.content || ''))
      .catch(() => setContent('加载失败'));
  }, [fileId]);

  return (
    <pre className="max-h-[70vh] max-w-full overflow-auto rounded-lg border bg-gray-900 p-5 text-sm text-gray-100 shadow">
      {content}
    </pre>
  );
}
