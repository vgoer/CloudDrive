'use client';

import { ReactNode } from 'react';
import { FileItem } from '@/lib/api/files';

interface FileContextMenuProps {
  children: ReactNode;
  file: FileItem;
  onOpen: (file: FileItem) => void;
  onRename: (file: FileItem) => void;
  onDelete: (file: FileItem) => void;
  onDownload: (file: FileItem) => void;
  onMove: (file: FileItem) => void;
}

export function FileContextMenu({
  children,
  file,
  onOpen,
  onRename,
  onDelete,
  onDownload,
  onMove,
}: FileContextMenuProps) {
  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    // Simple action menu via confirm/alert for MVP
    const action = window.prompt(
      `操作: ${file.name}\n1. 打开\n2. 重命名\n3. 下载\n4. 删除\n请输入数字:`
    );
    if (action === '1') onOpen(file);
    else if (action === '2') onRename(file);
    else if (action === '3' && file.mimeType !== 'folder') onDownload(file);
    else if (action === '4') onDelete(file);
  };

  return <span onContextMenu={handleContextMenu}>{children}</span>;
}
