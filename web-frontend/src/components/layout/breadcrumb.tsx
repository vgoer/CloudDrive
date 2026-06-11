'use client';

import { motion } from 'framer-motion';
import { motionTokens } from '@/lib/constants/motion-tokens';

interface BreadcrumbItem {
  id: string;
  name: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  onNavigate: (id: string | null) => void;
}

export function Breadcrumb({ items, onNavigate }: BreadcrumbProps) {
  return (
    <nav className="flex items-center gap-2 text-sm">
      <button
        onClick={() => onNavigate(null)}
        className="text-gray-500 hover:text-blue-600 transition-colors"
      >
        根目录
      </button>
      {items.map((item, index) => (
        <motion.div
          key={item.id}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            duration: motionTokens.duration.fast,
            delay: index * 0.05,
            ease: motionTokens.ease.default,
          }}
          className="flex items-center gap-2"
        >
          <span className="text-gray-400">/</span>
          <button
            onClick={() => onNavigate(item.id)}
            className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
          >
            {item.name}
          </button>
        </motion.div>
      ))}
    </nav>
  );
}
