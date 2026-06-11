'use client';

import { PageTransition } from '@/components/animations/page-transition';

export default function FilesPage() {
  return (
    <PageTransition>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">文件管理</h1>
        <p className="mt-2 text-gray-500">文件管理功能即将上线</p>
      </div>
    </PageTransition>
  );
}
