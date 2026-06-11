'use client';

import { PageTransition } from '@/components/animations/page-transition';

export default function TrashPage() {
  return (
    <PageTransition>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">回收站</h1>
        <p className="mt-2 text-gray-500">回收站功能即将上线</p>
      </div>
    </PageTransition>
  );
}
