'use client';

import { useCallback, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { motionTokens } from '@/lib/constants/motion-tokens';

interface UploadDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  disabled?: boolean;
}

export function UploadDropzone({ onFilesSelected, disabled }: UploadDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      onFilesSelected(Array.from(e.dataTransfer.files));
    },
    [disabled, onFilesSelected],
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        onFilesSelected(Array.from(e.target.files));
        e.target.value = '';
      }
    },
    [onFilesSelected],
  );

  return (
    <motion.div
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      animate={{
        borderColor: isDragging ? '#3b82f6' : disabled ? '#e5e7eb' : '#d1d5db',
        backgroundColor: isDragging ? '#eff6ff' : disabled ? '#f9fafb' : '#fafafa',
        scale: isDragging ? 1.02 : 1,
        boxShadow: isDragging
          ? '0 0 0 4px rgba(59,130,246,0.15)'
          : '0 0 0 0px rgba(59,130,246,0)',
      }}
      transition={{ duration: motionTokens.duration.fast, ease: motionTokens.ease.default }}
      className="relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-8 py-16 transition-colors"
    >
      <motion.div
        animate={{
          y: isDragging ? -8 : 0,
          scale: isDragging ? 1.15 : 1,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="flex flex-col items-center gap-3"
      >
        <motion.div
          animate={{ rotate: isDragging ? [0, -5, 5, 0] : 0 }}
          transition={{ repeat: isDragging ? Infinity : 0, duration: 1.5 }}
          className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-500"
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </motion.div>

        <div className="text-center">
          <p className="text-base font-medium text-gray-700">
            {isDragging ? '松手上传' : '拖拽文件到此处上传'}
          </p>
          <p className="mt-1 text-sm text-gray-400">
            或点击选择文件 · 支持单文件最大 10GB
          </p>
        </div>
      </motion.div>

      <input
        ref={inputRef}
        type="file"
        multiple
        disabled={disabled}
        onChange={handleChange}
        className="hidden"
      />
    </motion.div>
  );
}
