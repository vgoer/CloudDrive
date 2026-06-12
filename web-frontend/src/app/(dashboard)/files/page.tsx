'use client';

import { useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { PageTransition } from '@/components/animations/page-transition';
import { FileTable } from '@/components/file/file-table';
import { FileSearch } from '@/components/file/file-search';
import { FolderTree } from '@/components/folder/folder-tree';
import { UploadDialog } from '@/components/upload/upload-dialog';
import { UploadProgress } from '@/components/upload/upload-progress';
import { PreviewDialog } from '@/components/preview/preview-dialog';
import { Breadcrumb } from '@/components/layout/breadcrumb';
import { useFiles } from '@/hooks/use-files';
import { deleteFile, renameFile, moveFile, getDownloadUrl, FileItem } from '@/lib/api/files';
import { createFolder } from '@/lib/api/folders';
import { createShare, getShareUrl } from '@/lib/api/shares';

export default function FilesPage() {
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [breadcrumbPath, setBreadcrumbPath] = useState<{ id: string; name: string }[]>([]);

  const queryClient = useQueryClient();
  const { files, isLoading, invalidateFiles } = useFiles({
    parentId: currentFolderId,
    search: searchQuery || undefined,
  });

  const handleOpenFolder = useCallback((folder: FileItem) => {
    if (folder.mimeType === 'folder') {
      setBreadcrumbPath((prev) => [...prev, { id: folder.id, name: folder.name }]);
      setCurrentFolderId(folder.id);
    }
  }, []);

  const handleBreadcrumbNavigate = useCallback((folderId: string | null) => {
    if (folderId === null) {
      setCurrentFolderId(null);
      setBreadcrumbPath([]);
    } else {
      const index = breadcrumbPath.findIndex((item) => item.id === folderId);
      setBreadcrumbPath(breadcrumbPath.slice(0, index + 1));
      setCurrentFolderId(folderId);
    }
  }, [breadcrumbPath]);

  const handleRename = useCallback(async (file: FileItem) => {
    const newName = window.prompt('输入新名称:', file.name);
    if (newName && newName !== file.name) {
      await renameFile(file.id, newName);
      invalidateFiles();
    }
  }, [invalidateFiles]);

  const handleDelete = useCallback(async (file: FileItem) => {
    if (window.confirm(`确定删除 "${file.name}" 吗？`)) {
      await deleteFile(file.id);
      invalidateFiles();
    }
  }, [invalidateFiles]);

  const handleDownload = useCallback((file: FileItem) => {
    const url = getDownloadUrl(file.id);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
  }, []);

  const handleCreateFolder = useCallback(async () => {
    const name = window.prompt('输入文件夹名称:');
    if (name) {
      await createFolder(name, currentFolderId || undefined);
      queryClient.invalidateQueries({ queryKey: ['folderTree'] });
      invalidateFiles();
    }
  }, [currentFolderId, queryClient, invalidateFiles]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handlePreview = useCallback((file: FileItem) => {
    if (file.mimeType !== 'folder') setPreviewFile(file);
  }, []);

  const handleShare = useCallback(async (file: FileItem) => {
    const password = window.prompt('设置提取码（留空无密码）:') || undefined;
    const days = window.prompt('有效期天数（留空永久）:');
    try {
      const share = await createShare({
        fileId: file.id,
        password,
        expireAt: days ? new Date(Date.now() + +days * 86400000).toISOString() : undefined,
      });
      const url = getShareUrl(share.code);
      await navigator.clipboard.writeText(url);
      alert(`分享链接已复制！\n${url}\n提取码: ${password || '无'}`);
    } catch (e: any) {
      alert(e.response?.data?.message || '创建分享失败');
    }
  }, []);

  const handleBatchDelete = useCallback(async () => {
    if (selectedIds.size === 0) return;
    if (window.confirm(`确定删除选中的 ${selectedIds.size} 个文件吗？`)) {
      const { batchDeleteFiles } = await import('@/lib/api/files');
      await batchDeleteFiles(Array.from(selectedIds));
      setSelectedIds(new Set());
      invalidateFiles();
    }
  }, [selectedIds, invalidateFiles]);

  return (
    <PageTransition>
      <div className="flex h-full gap-6">
        {/* Sidebar: Folder Tree */}
        <div className="w-56 shrink-0 rounded-lg border bg-white p-3">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-700">目录</h2>
            <button
              onClick={handleCreateFolder}
              className="text-lg text-blue-600 hover:text-blue-700"
              title="新建文件夹"
            >
              +
            </button>
          </div>
          <FolderTree onSelect={handleBreadcrumbNavigate} selectedId={currentFolderId} />
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Breadcrumb items={breadcrumbPath} onNavigate={handleBreadcrumbNavigate} />
            </div>
            <div className="flex items-center gap-3">
              <FileSearch onSearch={setSearchQuery} />
              <button
                onClick={() => setUploadOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors shadow-sm"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                上传文件
              </button>
            </div>
          </div>

          {/* Batch Actions */}
          {selectedIds.size > 0 && (
            <div className="mb-3 flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm">
              <span>已选择 {selectedIds.size} 项</span>
              <button
                onClick={handleBatchDelete}
                className="ml-auto text-red-600 hover:text-red-700"
              >
                批量删除
              </button>
              <button
                onClick={() => setSelectedIds(new Set())}
                className="text-gray-500 hover:text-gray-700"
              >
                取消选择
              </button>
            </div>
          )}

          {/* File List */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            </div>
          ) : (
            <FileTable
              files={files}
              onOpen={handleOpenFolder}
              onPreview={handlePreview}
              onShare={handleShare}
              onRename={handleRename}
              onDelete={handleDelete}
              onDownload={handleDownload}
              onMove={() => {}}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
            />
          )}
        </div>
      </div>

      <UploadProgress />
      <UploadDialog
        open={uploadOpen}
        parentId={currentFolderId}
        onClose={() => setUploadOpen(false)}
        onComplete={() => { invalidateFiles(); }}
      />
      <PreviewDialog file={previewFile} onClose={() => setPreviewFile(null)} />
    </PageTransition>
  );
}
