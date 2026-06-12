'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileItem } from '@/lib/api/files';
import { StaggerContainer } from '@/components/animations/stagger-container';
import { FileContextMenu } from './file-context-menu';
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
          </tr>
        </thead>
        <StaggerContainer maxItems={20}>
          {files.map((file) => (
            <FileContextMenu
              key={file.id}
              file={file}
              onOpen={onOpen}
              onPreview={onPreview}
              onShare={onShare}
              onRename={onRename}
              onDelete={onDelete}
              onDownload={onDownload}
              onMove={onMove}
            >
              <motion.tr
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: { opacity: 1, y: 0 },
                }}
                className={cn(
                  'border-t hover:bg-gray-50 cursor-pointer transition-colors',
                  selectedIds.has(file.id) && 'bg-blue-50',
                )}
                onDoubleClick={() => file.mimeType === 'folder' && onOpen(file)}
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
              </motion.tr>
            </FileContextMenu>
          ))}
        </StaggerContainer>
      </table>
    </div>
  );
}
