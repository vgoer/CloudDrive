'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { motionTokens } from '@/lib/constants/motion-tokens';
import { UploadDropzone } from './upload-dropzone';
import { uploadFileInChunks, UploadTask } from '@/lib/utils/chunk-uploader';
import { useUploadStore } from '@/stores/upload-store';

interface UploadDialogProps {
  open: boolean;
  parentId: string | null;
  onClose: () => void;
  onComplete: () => void;
}

function formatSize(bytes: number) {
  if (bytes === 0) return '0 B';
  const u = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / 1024 ** i).toFixed(1)} ${u[i]}`;
}

export function UploadDialog({ open, parentId, onClose, onComplete }: UploadDialogProps) {
  const [phase, setPhase] = useState<'select' | 'uploading'>('select');
  const [tasks, setTasks] = useState<Map<string, UploadTask>>(new Map());
  const addTask = useUploadStore((s) => s.addTask);
  const updateTask = useUploadStore((s) => s.updateTask);

  const handleFiles = async (files: File[]) => {
    if (files.length === 0) return;
    setPhase('uploading');

    const newTasks = new Map<string, UploadTask>();
    setTasks(newTasks);

    for (const file of files) {
      await uploadFileInChunks(file, parentId, (task) => {
        if (task.status === 'pending') {
          addTask(task);
          newTasks.set(task.fileId, task);
          setTasks(new Map(newTasks));
        } else {
          updateTask(task.fileId, task);
          newTasks.set(task.fileId, task);
          setTasks(new Map(newTasks));
        }
      });
    }

    onComplete();
  };

  const allDone = phase === 'uploading' && Array.from(tasks.values()).every(t => t.status === 'completed' || t.status === 'failed');
  const totalProgress = tasks.size > 0
    ? Math.round(
        Array.from(tasks.values()).reduce((sum, t) =>
          sum + (t.totalChunks > 0 ? (t.uploadedChunks / t.totalChunks) * 100 : 0), 0
        ) / tasks.size
      )
    : 0;

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={phase === 'select' ? onClose : undefined}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: motionTokens.duration.normal, ease: motionTokens.ease.decelerate }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-xl rounded-2xl bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b px-6 py-4">
            <h2 className="text-lg font-semibold text-gray-900">
              {phase === 'select' ? '上传文件' : `上传中 (${totalProgress}%)`}
            </h2>
            {phase === 'select' && (
              <button onClick={onClose} className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </div>

          {/* Body */}
          <div className="p-6">
            {phase === 'select' ? (
              <UploadDropzone onFilesSelected={handleFiles} />
            ) : (
              <div className="flex flex-col gap-3 max-h-[50vh] overflow-auto">
                {/* Overall progress bar */}
                <div className="mb-2">
                  <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                    <motion.div
                      className="h-full rounded-full bg-blue-600"
                      initial={{ width: 0 }}
                      animate={{ width: `${totalProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500 text-center">
                    {allDone ? '上传完成' : `总进度 ${totalProgress}%`}
                  </p>
                </div>

                {Array.from(tasks.values()).map((task) => {
                  const pct = task.totalChunks > 0
                    ? Math.round((task.uploadedChunks / task.totalChunks) * 100)
                    : 0;
                  const isDone = task.status === 'completed';
                  const isFail = task.status === 'failed';

                  return (
                    <motion.div
                      key={task.fileId}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-3 rounded-lg border bg-gray-50 px-4 py-3"
                    >
                      <span className="text-lg">
                        {isDone ? '✅' : isFail ? '❌' : '📄'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-700 truncate">{task.fileName}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200">
                            <motion.div
                              className={`h-full rounded-full ${
                                isDone ? 'bg-green-500' : isFail ? 'bg-red-500' : 'bg-blue-500'
                              }`}
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.3 }}
                            />
                          </div>
                          <span className="text-xs text-gray-500 w-8 text-right">
                            {isDone ? '完成' : isFail ? '失败' : `${pct}%`}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {allDone && (
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={onClose}
                    className="mt-2 w-full rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                  >
                    完成
                  </motion.button>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
