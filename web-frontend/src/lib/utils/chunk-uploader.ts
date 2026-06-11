import { initUpload, uploadChunk, completeUpload } from '@/lib/api/files';

export interface UploadTask {
  fileId: string;
  fileName: string;
  totalChunks: number;
  uploadedChunks: number;
  status: 'pending' | 'uploading' | 'completed' | 'failed';
  error?: string;
}

export async function uploadFileInChunks(
  file: File,
  parentId: string | null,
  onProgress: (task: UploadTask) => void,
): Promise<void> {
  const CHUNK_SIZE = 5 * 1024 * 1024; // 5MB
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

  const { fileId, totalChunks: serverChunks } = await initUpload({
    fileName: file.name,
    mimeType: file.type || 'application/octet-stream',
    sizeBytes: file.size,
    parentId: parentId || undefined,
  });

  const task: UploadTask = {
    fileId,
    fileName: file.name,
    totalChunks: serverChunks,
    uploadedChunks: 0,
    status: 'uploading',
  };

  onProgress({ ...task });

  for (let i = 0; i < totalChunks; i++) {
    const start = i * CHUNK_SIZE;
    const end = Math.min(start + CHUNK_SIZE, file.size);
    const chunk = file.slice(start, end);

    try {
      await uploadChunk(fileId, i, chunk);
      task.uploadedChunks = i + 1;
      onProgress({ ...task });
    } catch (err: any) {
      task.status = 'failed';
      task.error = err.message;
      onProgress({ ...task });
      return;
    }
  }

  await completeUpload(fileId);
  task.status = 'completed';
  onProgress({ ...task });
}
