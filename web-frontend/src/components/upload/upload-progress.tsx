'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { motionTokens } from '@/lib/constants/motion-tokens';
import { useUploadStore } from '@/stores/upload-store';

export function UploadProgress() {
  const tasks = useUploadStore((s) => s.tasks);
  const clearCompleted = useUploadStore((s) => s.clearCompleted);
  const [collapsed, setCollapsed] = useState(false);

  const activeTasks = tasks.filter((t) => t.status === 'uploading');
  const completedTasks = tasks.filter((t) => t.status === 'completed');
  const failedTasks = tasks.filter((t) => t.status === 'failed');

  const hasTasks = tasks.length > 0;

  if (!hasTasks) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-2 w-80 rounded-xl border bg-white shadow-xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b px-4 py-2.5">
              <span className="text-sm font-medium text-gray-700">
                上传队列 ({tasks.length})
              </span>
              <div className="flex items-center gap-1">
                {(completedTasks.length > 0 || failedTasks.length > 0) && (
                  <button onClick={clearCompleted} className="rounded px-2 py-0.5 text-xs text-gray-500 hover:bg-gray-100">
                    清除
                  </button>
                )}
                <button
                  onClick={() => setCollapsed(true)}
                  className="rounded p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Task List */}
            <div className="max-h-64 overflow-auto p-2">
              {[...activeTasks, ...completedTasks.slice(0, 2), ...failedTasks.slice(0, 2)].map((task) => {
                const pct = task.totalChunks > 0
                  ? Math.round((task.uploadedChunks / task.totalChunks) * 100)
                  : 0;
                const isDone = task.status === 'completed';
                const isFail = task.status === 'failed';

                return (
                  <motion.div
                    key={task.fileId}
                    layout
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5"
                  >
                    <span className="text-sm">
                      {isDone ? '✅' : isFail ? '❌' : '⏳'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-xs font-medium text-gray-600">{task.fileName}</p>
                      {!isDone && !isFail && (
                        <div className="mt-1 h-1 overflow-hidden rounded-full bg-gray-200">
                          <motion.div
                            className="h-full rounded-full bg-blue-500"
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.3 }}
                          />
                        </div>
                      )}
                      {isFail && task.error && (
                        <p className="text-xs text-red-500 truncate">{task.error}</p>
                      )}
                    </div>
                  </motion.div>
                );
              })}
              {tasks.length > 5 && (
                <p className="text-center text-xs text-gray-400 py-1">
                  还有 {tasks.length - 5} 项...
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Button */}
      <motion.button
        onClick={() => setCollapsed(!collapsed)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`rounded-full p-3 shadow-lg transition-colors ${
          collapsed ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border'
        }`}
      >
        <div className="relative">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          {activeTasks.length > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
              {activeTasks.length}
            </span>
          )}
        </div>
      </motion.button>
    </div>
  );
}
