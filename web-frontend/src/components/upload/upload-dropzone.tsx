'use client';

import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { motionTokens } from '@/lib/constants/motion-tokens';
import { uploadFileInChunks, UploadTask } from '@/lib/utils/chunk-uploader';
import { useUploadStore } from '@/stores/upload-store';
import { cn } from '@/lib/utils';

interface UploadDropzoneProps {
  parentId: string | null;
  onComplete: () => void;
}

export function UploadDropzone({ parentId, onComplete }: UploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const addTask = useUploadStore((s) => s.addTask);
  const updateTask = useUploadStore((s) => s.updateTask);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      for (const file of files) {
        await uploadFileInChunks(file, parentId, (task) => {
          if (task.status === 'pending') addTask(task);
          else updateTask(task.fileId, task);
        });
      }
      onComplete();
    },
    [parentId, addTask, updateTask, onComplete],
  );

  return (
    <motion.div
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      animate={{
        borderColor: isDragging ? '#3b82f6' : '#e5e7eb',
        backgroundColor: isDragging ? '#eff6ff' : '#ffffff',
        scale: isDragging ? 1.01 : 1,
      }}
      transition={{ duration: motionTokens.duration.fast }}
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-12 transition-colors',
      )}
    >
      <motion.span
        animate={{ y: isDragging ? -4 : 0 }}
        className="text-3xl"
      >
        ☁️
      </motion.span>
      <p className="mt-2 text-sm text-gray-500">
        拖拽文件到此处上传，或点击选择文件
      </p>
      <input
        type="file"
        multiple
        onChange={async (e) => {
          const files = Array.from(e.target.files || []);
          for (const file of files) {
            await uploadFileInChunks(file, parentId, (task) => {
              if (task.status === 'pending') addTask(task);
              else updateTask(task.fileId, task);
            });
          }
          onComplete();
          e.target.value = '';
        }}
        className="mt-3 text-sm"
      />
    </motion.div>
  );
}
