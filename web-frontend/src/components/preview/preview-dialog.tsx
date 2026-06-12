'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { motionTokens } from '@/lib/constants/motion-tokens';
import { FileItem } from '@/lib/api/files';

interface PreviewDialogProps {
  file: FileItem | null;
  onClose: () => void;
}

function getPreviewUrl(fileId: string, type: string): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080/api/v1';
  const token = localStorage.getItem('accessToken');
  return `${base}/preview/${type}/${fileId}?token=${token}`;
}

function isImage(mimeType: string) { return /^image\//.test(mimeType); }
function isVideo(mimeType: string) { return /^video\//.test(mimeType); }
function isAudio(mimeType: string) { return /^audio\//.test(mimeType); }
function isPdf(mimeType: string) { return mimeType === 'application/pdf'; }
function isText(mimeType: string) {
  return /^text\//.test(mimeType) || ['application/json', 'application/javascript'].includes(mimeType);
}

export function PreviewDialog({ file, onClose }: PreviewDialogProps) {
  if (!file) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="max-h-[90vh] max-w-[90vw] overflow-auto rounded-lg bg-white shadow-2xl"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: motionTokens.duration.normal, ease: motionTokens.ease.decelerate }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b px-4 py-3">
            <h3 className="text-lg font-semibold">{file.name}</h3>
            <button onClick={onClose} className="text-2xl text-gray-400 hover:text-gray-600">×</button>
          </div>
          <div className="p-4">
            {isImage(file.mimeType) && (
              <img src={getPreviewUrl(file.id, 'image')} alt={file.name} className="max-h-[70vh] object-contain" />
            )}
            {isVideo(file.mimeType) && (
              <video controls className="max-h-[70vh] max-w-full">
                <source src={getPreviewUrl(file.id, 'video')} type={file.mimeType} />
              </video>
            )}
            {isAudio(file.mimeType) && (
              <audio controls className="w-full">
                <source src={getPreviewUrl(file.id, 'audio')} type={file.mimeType} />
              </audio>
            )}
            {isPdf(file.mimeType) && (
              <iframe src={getPreviewUrl(file.id, 'image')} className="h-[70vh] w-full" title={file.name} />
            )}
            {isText(file.mimeType) && (
              <iframe srcDoc={`<pre style="padding:16px;font-size:13px;white-space:pre-wrap;word-break:break-all"></pre>`}
                className="h-[70vh] w-full border" title={file.name}
                onLoad={async (e) => {
                  const res = await fetch(getPreviewUrl(file.id, 'text'), {
                    headers: { Authorization: `Bearer ${localStorage.getItem('accessToken')}` },
                  });
                  const data = await res.json();
                  const doc = (e.target as HTMLIFrameElement).contentDocument;
                  if (doc) doc.querySelector('pre')!.textContent = data.data?.content || data.content || '';
                }}
              />
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
