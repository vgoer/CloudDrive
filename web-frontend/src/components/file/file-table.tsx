'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileItem } from '@/lib/api/files';
import { cn } from '@/lib/utils';

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '-';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('zh-CN', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  });
}

interface FileTableProps {
  files: FileItem[];
  onOpen: (file: FileItem) => void;
  onPreview?: (file: FileItem) => void;
  onShare?: (file: FileItem) => void;
  onRename: (file: FileItem) => void;
  onDelete: (file: FileItem) => void;
  onDownload: (file: FileItem) => void;
  onMove: (file: FileItem) => void;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
}

export function FileTable({
  files,
  onOpen,
  onPreview,
  onShare,
  onRename,
  onDelete,
  onDownload,
  onMove,
  selectedIds,
  onToggleSelect,
}: FileTableProps) {
  if (files.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-20 text-gray-400"
      >
        <span className="text-4xl">📂</span>
        <p className="mt-3 text-sm">暂无文件</p>
      </motion.div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 text-left">
          <tr>
            <th className="w-10 px-4 py-3">
              <input
                type="checkbox"
                onChange={() => {
                  files.forEach((f) => onToggleSelect(f.id));
                }}
                checked={files.length > 0 && files.every((f) => selectedIds.has(f.id))}
                className="rounded"
              />
            </th>
            <th className="px-4 py-3 font-medium text-gray-600">名称</th>
            <th className="px-4 py-3 font-medium text-gray-600">大小</th>
            <th className="px-4 py-3 font-medium text-gray-600">修改时间</th>
            <th className="px-4 py-3 text-right font-medium text-gray-600">操作</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => (
              <motion.tr
                key={file.id}
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: { opacity: 1, y: 0 },
                }}
                className={cn(
                  'border-t hover:bg-gray-50 cursor-pointer transition-colors',
                  selectedIds.has(file.id) && 'bg-blue-50',
                )}
                onDoubleClick={() => {
                  if (file.mimeType === 'folder') onOpen(file);
                  else onPreview?.(file);
                }}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.has(file.id)}
                    onChange={() => onToggleSelect(file.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="rounded"
                  />
                </td>
                <td className="px-4 py-3">
                  <span className="flex items-center gap-2">
                    <span>{file.mimeType === 'folder' ? '📁' : '📄'}</span>
                    <span className="font-medium text-gray-900">{file.name}</span>
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {file.mimeType === 'folder' ? '-' : formatFileSize(file.sizeBytes)}
                </td>
                <td className="px-4 py-3 text-gray-500">{formatDate(file.updatedAt)}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {file.mimeType !== 'folder' && onPreview && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onPreview(file); }}
                        className="rounded p-1.5 text-gray-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        title="预览"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      </button>
                    )}
                    {file.mimeType !== 'folder' && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onDownload(file); }}
                        className="rounded p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                        title="下载"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                      </button>
                    )}
                    {file.mimeType !== 'folder' && onShare && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onShare(file); }}
                        className="rounded p-1.5 text-gray-400 hover:bg-green-50 hover:text-green-600 transition-colors"
                        title="分享"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                      </button>
                    )}
                    <button
                      onClick={(e) => { e.stopPropagation(); onDelete(file); }}
                      className="rounded p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                      title="删除"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                    </button>
                  </div>
                </td>
              </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
