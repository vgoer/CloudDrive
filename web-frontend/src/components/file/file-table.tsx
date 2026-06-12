'use client';

import { motion } from 'framer-motion';
import { FileItem } from '@/lib/api/files';
import { cn, formatFileSize } from '@/lib/utils';
import { Icon } from '@/components/icons';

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
                      <Action title="预览" color="hover:bg-blue-50 hover:text-blue-600" onClick={() => onPreview(file)}>
                        <Icon name="eye" />
                      </Action>
                    )}
                    {file.mimeType !== 'folder' && (
                      <Action title="下载" color="hover:bg-gray-100 hover:text-gray-700" onClick={() => onDownload(file)}>
                        <Icon name="download" />
                      </Action>
                    )}
                    {file.mimeType !== 'folder' && onShare && (
                      <Action title="分享" color="hover:bg-green-50 hover:text-green-600" onClick={() => onShare(file)}>
                        <Icon name="share" />
                      </Action>
                    )}
                    <Action title="删除" color="hover:bg-red-50 hover:text-red-600" onClick={() => onDelete(file)}>
                      <Icon name="trash" />
                    </Action>
                  </div>
                </td>
              </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Action({ title, color, onClick, children }: {
  title: string; color: string; onClick: () => void; children: React.ReactNode;
}) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      className={`rounded p-1.5 text-gray-400 ${color} transition-colors`}
      title={title}
    >
      {children}
    </button>
  );
}
