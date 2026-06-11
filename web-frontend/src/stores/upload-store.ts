import { create } from 'zustand';
import { UploadTask } from '@/lib/utils/chunk-uploader';

interface UploadState {
  tasks: UploadTask[];
  addTask: (task: UploadTask) => void;
  updateTask: (fileId: string, updates: Partial<UploadTask>) => void;
  removeTask: (fileId: string) => void;
  clearCompleted: () => void;
}

export const useUploadStore = create<UploadState>((set) => ({
  tasks: [],
  addTask: (task) => set((s) => ({ tasks: [...s.tasks, task] })),
  updateTask: (fileId, updates) =>
    set((s) => ({
      tasks: s.tasks.map((t) => (t.fileId === fileId ? { ...t, ...updates } : t)),
    })),
  removeTask: (fileId) => set((s) => ({ tasks: s.tasks.filter((t) => t.fileId !== fileId) })),
  clearCompleted: () =>
    set((s) => ({ tasks: s.tasks.filter((t) => t.status !== 'completed' && t.status !== 'failed') })),
}));
