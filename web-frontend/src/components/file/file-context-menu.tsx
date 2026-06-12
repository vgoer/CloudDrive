'use client';

import { ReactNode } from 'react';
import { FileItem } from '@/lib/api/files';

interface FileContextMenuProps {
  children: ReactNode;
  file: FileItem;
  onOpen: (file: FileItem) => void;
  onPreview?: (file: FileItem) => void;
  onShare?: (file: FileItem) => void;
  onRename: (file: FileItem) => void;
  onDelete: (file: FileItem) => void;
  onDownload: (file: FileItem) => void;
  onMove: (file: FileItem) => void;
}

export function FileContextMenu({
  children,
  file,
  onOpen,
  onPreview,
  onShare,
  onRename,
  onDelete,
  onDownload,
  onMove,
}: FileContextMenuProps) {
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    const menu = [
      '1. 打开',
      ...(file.mimeType !== 'folder' ? ['2. 预览', '3. 下载', '4. 分享'] : []),
      '5. 重命名',
      '6. 删除',
    ].join('\n');
    const action = window.prompt(`操作: ${file.name}\n${menu}\n请输入数字:`);
    if (!action) return;

    const isFile = file.mimeType !== 'folder';
    if (isFile) {
      if (action === '1') onOpen(file);
      else if (action === '2' && onPreview) onPreview(file);
      else if (action === '3') onDownload(file);
      else if (action === '4' && onShare) onShare(file);
      else if (action === '5') onRename(file);
      else if (action === '6') onDelete(file);
    } else {
      if (action === '1') onOpen(file);
      else if (action === '5') onRename(file);
      else if (action === '6') onDelete(file);
    }
  };

  return <span onContextMenu={handleContextMenu}>{children}</span>;
}
