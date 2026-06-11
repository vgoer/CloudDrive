'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { motionTokens } from '@/lib/constants/motion-tokens';
import { useUploadStore } from '@/stores/upload-store';

export function UploadProgress() {
  const tasks = useUploadStore((s) => s.tasks);
  const clearCompleted = useUploadStore((s) => s.clearCompleted);

  if (tasks.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      <AnimatePresence>
        {tasks.map((task) => {
          const progress = task.totalChunks > 0
            ? Math.round((task.uploadedChunks / task.totalChunks) * 100)
            : 0;

          return (
            <motion.div
              key={task.fileId}
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.9 }}
              transition={{ duration: motionTokens.duration.normal, ease: motionTokens.ease.decelerate }}
              className="w-72 rounded-lg border bg-white p-3 shadow-lg"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="truncate font-medium">{task.fileName}</span>
                <span className="text-gray-500">{progress}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-200">
                <motion.div
                  className="h-full rounded-full bg-blue-600"
                  initial={{ width: 0 }}
                  animate={{
                    width: `${progress}%`,
                    backgroundColor:
                      task.status === 'completed'
                        ? '#22c55e'
                        : task.status === 'failed'
                          ? '#ef4444'
                          : '#3b82f6',
                  }}
                  transition={{ duration: motionTokens.duration.fast }}
                />
              </div>
              {task.status === 'failed' && (
                <p className="mt-1 text-xs text-red-500">{task.error}</p>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
      {tasks.some((t) => t.status === 'completed' || t.status === 'failed') && (
        <button
          onClick={clearCompleted}
          className="self-end text-xs text-gray-500 hover:text-gray-700"
        >
          清除已完成
        </button>
      )}
    </div>
  );
}
